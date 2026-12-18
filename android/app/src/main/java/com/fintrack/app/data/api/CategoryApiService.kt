package com.fintrack.app.data.api

import com.fintrack.app.data.models.*
import retrofit2.Response
import retrofit2.http.*

interface CategoryApiService {
    @GET("/api/v1/categories")
    suspend fun getCategories(): Response<ApiResponse<List<CategoryResponse>>>

    @POST("/api/v1/categories")
    suspend fun createCategory(@Body request: CategoryCreateRequest): Response<ApiResponse<CategoryResponse>>

    @PUT("/api/v1/categories/{id}")
    suspend fun updateCategory(
        @Path("id") id: String,
        @Body request: CategoryCreateRequest
    ): Response<ApiResponse<CategoryResponse>>

    @DELETE("/api/v1/categories/{id}")
    suspend fun deleteCategory(
        @Path("id") id: String,
        @Query("reassign_to_id") reassignToId: String? = null
    ): Response<ApiResponse<MessageResponse>>
}
