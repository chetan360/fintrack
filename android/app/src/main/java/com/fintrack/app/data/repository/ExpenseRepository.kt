package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.*

class ExpenseRepository {
    suspend fun getExpenses(
        page: Int = 1,
        limit: Int = 100,
        categoryId: String? = null,
        startDate: String? = null,
        endDate: String? = null,
        paymentMode: String? = null,
        search: String? = null,
        sortBy: String = "expense_date",
        sortOrder: String = "desc"
    ): Result<List<ExpenseResponse>> {
        return try {
            val response = ApiClient.expenseApi.getExpenses(
                page = page,
                pageSize = limit,
                categoryId = categoryId,
                dateFrom = startDate,
                dateTo = endDate,
                paymentMode = paymentMode,
                search = search,
                sortBy = sortBy,
                sortDir = sortOrder
            )
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun createExpense(
        title: String,
        amount: Double,
        date: String,
        categoryId: String,
        notes: String?,
        paymentMode: String
    ): Result<ExpenseResponse> {
        return try {
            val request = ExpenseCreateRequest(
                title = title.trim(),
                amount = amount,
                date = date,
                categoryId = categoryId,
                notes = notes?.trim()?.ifBlank { null },
                paymentMode = paymentMode.lowercase()
            )
            val response = ApiClient.expenseApi.createExpense(request)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateExpense(
        id: String,
        title: String?,
        amount: Double?,
        date: String?,
        categoryId: String?,
        notes: String?,
        paymentMode: String?
    ): Result<ExpenseResponse> {
        return try {
            val request = ExpenseUpdateRequest(
                title = title?.trim(),
                amount = amount,
                date = date,
                categoryId = categoryId,
                notes = notes?.trim(),
                paymentMode = paymentMode?.lowercase()
            )
            val response = ApiClient.expenseApi.updateExpense(id, request)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteExpense(id: String): Result<String> {
        return try {
            val response = ApiClient.expenseApi.deleteExpense(id)
            if (response.isSuccessful) {
                Result.success("Expense deleted")
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
