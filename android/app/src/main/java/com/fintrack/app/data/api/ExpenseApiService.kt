package com.fintrack.app.data.api

import com.fintrack.app.data.models.*
import retrofit2.Response
import retrofit2.http.*

interface ExpenseApiService {
    @GET("/api/v1/expenses")
    suspend fun getExpenses(
        @Query("page") page: Int = 1,
        @Query("page_size") pageSize: Int = 100,
        @Query("category_id") categoryId: String? = null,
        @Query("date_from") dateFrom: String? = null,
        @Query("date_to") dateTo: String? = null,
        @Query("payment_mode") paymentMode: String? = null,
        @Query("search") search: String? = null,
        @Query("sort_by") sortBy: String = "expense_date",
        @Query("sort_dir") sortDir: String = "desc"
    ): Response<ApiResponse<List<ExpenseResponse>>>

    @GET("/api/v1/expenses/{id}")
    suspend fun getExpenseById(@Path("id") id: String): Response<ApiResponse<ExpenseResponse>>

    @POST("/api/v1/expenses")
    suspend fun createExpense(@Body request: ExpenseCreateRequest): Response<ApiResponse<ExpenseResponse>>

    @PUT("/api/v1/expenses/{id}")
    suspend fun updateExpense(
        @Path("id") id: String,
        @Body request: ExpenseUpdateRequest
    ): Response<ApiResponse<ExpenseResponse>>

    @DELETE("/api/v1/expenses/{id}")
    suspend fun deleteExpense(@Path("id") id: String): Response<ApiResponse<MessageResponse>>
}
