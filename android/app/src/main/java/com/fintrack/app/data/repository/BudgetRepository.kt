package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.*

class BudgetRepository {

    private fun normalizeMonth(month: String?): String? {
        if (month == null) return null
        val trimmed = month.trim()
        return if (trimmed.length == 7) "$trimmed-01" else trimmed
    }

    suspend fun getBudgetStatus(month: String? = null): Result<BudgetStatusResponse> {
        return try {
            val periodMonth = normalizeMonth(month)
            val response = ApiClient.budgetApi.getBudgetStatus(periodMonth)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getBudgets(month: String? = null): Result<List<BudgetResponse>> {
        return try {
            val periodMonth = normalizeMonth(month)
            val response = ApiClient.budgetApi.getBudgets(periodMonth)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data ?: emptyList())
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun setBudget(month: String, amount: Double, categoryId: String? = null): Result<BudgetResponse> {
        return try {
            val periodMonth = normalizeMonth(month) ?: month
            val response = ApiClient.budgetApi.setBudget(
                BudgetCreateRequest(
                    amount = amount,
                    categoryId = categoryId?.takeIf { it.isNotBlank() },
                    month = periodMonth
                )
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

    suspend fun deleteBudget(id: String): Result<String> {
        return try {
            val response = ApiClient.budgetApi.deleteBudget(id)
            if (response.isSuccessful) {
                Result.success("Budget deleted")
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
