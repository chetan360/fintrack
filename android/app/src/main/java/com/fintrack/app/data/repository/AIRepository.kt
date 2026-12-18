package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.*
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import java.io.File

class AIRepository {
    suspend fun scanReceipt(file: File): Result<ReceiptScanResponse> {
        return try {
            val reqBody = file.asRequestBody("image/*".toMediaTypeOrNull())
            val part = MultipartBody.Part.createFormData("file", file.name, reqBody)
            val response = ApiClient.aiApi.scanReceipt(part)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun parseExpense(text: String): Result<ExpenseParseResponse> {
        return try {
            val response = ApiClient.aiApi.parseExpense(mapOf("text" to text))
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun chatWithAdvisor(message: String, history: List<AIChatMessage>): Result<AIChatResponse> {
        return try {
            val historyPayload = history.takeLast(8).map {
                mapOf("role" to it.role, "content" to it.content)
            }
            val response = ApiClient.aiApi.chatWithAdvisor(AIChatRequest(message, historyPayload))
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun getSpendingForecast(month: String? = null): Result<AIForecastResponse> {
        return try {
            val response = ApiClient.aiApi.getSpendingForecast(month)
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
