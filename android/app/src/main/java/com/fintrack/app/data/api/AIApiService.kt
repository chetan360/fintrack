package com.fintrack.app.data.api

import com.fintrack.app.data.models.*
import okhttp3.MultipartBody
import retrofit2.Response
import retrofit2.http.*

interface AIApiService {
    @Multipart
    @POST("/api/v1/ai/scan-receipt")
    suspend fun scanReceipt(
        @Part file: MultipartBody.Part
    ): Response<ApiResponse<ReceiptScanResponse>>

    @POST("/api/v1/ai/parse-expense")
    suspend fun parseExpense(
        @Body body: Map<String, String>
    ): Response<ApiResponse<ExpenseParseResponse>>

    @POST("/api/v1/ai/chat")
    suspend fun chatWithAdvisor(
        @Body request: AIChatRequest
    ): Response<ApiResponse<AIChatResponse>>

    @GET("/api/v1/ai/forecast")
    suspend fun getSpendingForecast(
        @Query("month") month: String? = null
    ): Response<ApiResponse<AIForecastResponse>>
}
