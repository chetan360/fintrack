package com.fintrack.app.data.api

import com.fintrack.app.data.models.*
import retrofit2.Response
import retrofit2.http.*

interface BudgetApiService {
    @GET("/api/v1/budgets/status")
    suspend fun getBudgetStatus(
        @Query("period_month") month: String? = null // "YYYY-MM-01"
    ): Response<ApiResponse<BudgetStatusResponse>>

    @GET("/api/v1/budgets")
    suspend fun getBudgets(
        @Query("period_month") month: String? = null
    ): Response<ApiResponse<List<BudgetResponse>>>

    @POST("/api/v1/budgets")
    suspend fun setBudget(@Body request: BudgetCreateRequest): Response<ApiResponse<BudgetResponse>>

    @DELETE("/api/v1/budgets/{id}")
    suspend fun deleteBudget(@Path("id") id: String): Response<ApiResponse<MessageResponse>>
}
