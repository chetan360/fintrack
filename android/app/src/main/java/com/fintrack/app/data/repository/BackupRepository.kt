package com.fintrack.app.data.repository

import android.content.Context
import com.fintrack.app.data.crypto.BackupEncryptor
import com.fintrack.app.data.models.*
import com.fintrack.app.data.storage.TokenManager
import com.google.gson.Gson
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

class BackupRepository(
    private val tokenManager: TokenManager,
    private val categoryRepository: CategoryRepository,
    private val expenseRepository: ExpenseRepository,
    private val budgetRepository: BudgetRepository
) {
    private val gson = Gson()

    data class RestoreSummary(
        val categoriesRestored: Int,
        val budgetsRestored: Int,
        val expensesRestored: Int,
        val backupDate: String
    )

    suspend fun createEncryptedBackup(context: Context, password: String? = null): Result<File> = withContext(Dispatchers.IO) {
        try {
            val user = tokenManager.getUser()

            // 1. Fetch categories
            val categoriesResult = categoryRepository.getCategories()
            val categories = categoriesResult.getOrNull() ?: emptyList()

            // 2. Fetch budgets
            val currentMonth = SimpleDateFormat("yyyy-MM-01", Locale.getDefault()).format(Date())
            val budgetsResult = budgetRepository.getBudgets(currentMonth)
            val budgets = budgetsResult.getOrNull() ?: emptyList()

            // 3. Fetch expenses
            val expensesResult = expenseRepository.getExpenses(limit = 1000)
            val expenses = expensesResult.getOrNull() ?: emptyList()

            val timestamp = SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()).format(Date())
            val fileTimestamp = SimpleDateFormat("yyyy_MM_dd_HHmmss", Locale.getDefault()).format(Date())

            val payload = BackupDataPayload(
                appName = "FinTrack",
                version = "1.0",
                backupTimestamp = timestamp,
                userId = user?.id,
                userEmail = user?.email,
                categories = categories,
                budgets = budgets,
                expenses = expenses
            )

            val jsonString = gson.toJson(payload)

            // 4. Encrypt with AES-256-GCM
            val encryptedBytes = BackupEncryptor.encrypt(jsonString, password?.ifBlank { null })

            // 5. Write to .enc file in cache
            val backupDir = File(context.cacheDir, "backups").apply { mkdirs() }
            val backupFile = File(backupDir, "expense_backup_$fileTimestamp.enc")
            backupFile.writeBytes(encryptedBytes)

            Result.success(backupFile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun restoreEncryptedBackup(encryptedBytes: ByteArray, password: String? = null): Result<RestoreSummary> = withContext(Dispatchers.IO) {
        try {
            if (encryptedBytes.isEmpty()) {
                throw IllegalArgumentException("The selected backup file is empty.")
            }

            // 1. Decrypt AES-256-GCM
            val decryptedJson = BackupEncryptor.decrypt(encryptedBytes, password?.ifBlank { null })

            // 2. Parse JSON
            val payload = gson.fromJson(decryptedJson, BackupDataPayload::class.java)
                ?: throw IllegalArgumentException("Invalid backup payload structure.")

            // 3. Fetch current categories & reconcile
            val currentCategoriesResult = categoryRepository.getCategories()
            val existingCategories = currentCategoriesResult.getOrNull() ?: emptyList()
            val existingCategoryMap = existingCategories.associateBy { it.name.lowercase().trim() }.toMutableMap()

            val categoryIdMap = mutableMapOf<String, String>()
            var categoriesCreated = 0

            // Reconcile categories from backup
            for (backupCat in payload.categories) {
                val existing = existingCategoryMap[backupCat.name.lowercase().trim()]
                if (existing != null) {
                    categoryIdMap[backupCat.id] = existing.id
                } else {
                    val createResult = categoryRepository.createCategory(
                        name = backupCat.name,
                        icon = backupCat.icon ?: "Tag",
                        color = backupCat.color ?: "#10B981"
                    )
                    if (createResult.isSuccess) {
                        val newCat = createResult.getOrThrow()
                        categoryIdMap[backupCat.id] = newCat.id
                        existingCategoryMap[newCat.name.lowercase().trim()] = newCat
                        categoriesCreated++
                    }
                }
            }

            // Refresh category list to ensure we have a fallback ID
            val refreshedCategories = categoryRepository.getCategories().getOrNull() ?: existingCategories
            val fallbackCatId = refreshedCategories.firstOrNull()?.id ?: ""

            // 4. Reconcile budgets
            var budgetsRestored = 0
            for (backupBudget in payload.budgets) {
                val mappedCatId = backupBudget.categoryId?.let { categoryIdMap[it] ?: it }
                val budgetMonth = if (backupBudget.month.length == 7) "${backupBudget.month}-01" else backupBudget.month
                val setRes = budgetRepository.setBudget(
                    month = budgetMonth,
                    amount = backupBudget.amount,
                    categoryId = mappedCatId?.takeIf { it.isNotBlank() }
                )
                if (setRes.isSuccess) budgetsRestored++
            }

            // 5. Restore expenses
            var expensesRestored = 0
            for (backupExp in payload.expenses) {
                val mappedCatId = categoryIdMap[backupExp.categoryId]
                    ?: backupExp.categoryId.takeIf { it.isNotBlank() }
                    ?: fallbackCatId

                if (mappedCatId.isNotBlank()) {
                    val createRes = expenseRepository.createExpense(
                        title = backupExp.title,
                        amount = backupExp.amount,
                        date = backupExp.date,
                        categoryId = mappedCatId,
                        notes = backupExp.notes,
                        paymentMode = backupExp.paymentMode ?: "cash"
                    )
                    if (createRes.isSuccess) {
                        expensesRestored++
                    }
                }
            }

            Result.success(
                RestoreSummary(
                    categoriesRestored = categoriesCreated,
                    budgetsRestored = budgetsRestored,
                    expensesRestored = expensesRestored,
                    backupDate = payload.backupTimestamp
                )
            )
        } catch (e: Exception) {
            val msg = when {
                e.message?.contains("AEADBadTagException") == true || e.message?.contains("Tag mismatch") == true ->
                    "Incorrect backup password or file integrity error. Please check your password."
                e.message?.contains("Not a recognized") == true ->
                    "Not a recognized FinTrack .enc file. Please select a valid backup file."
                else -> e.localizedMessage ?: "Failed to restore backup"
            }
            Result.failure(Exception(msg))
        }
    }
}
