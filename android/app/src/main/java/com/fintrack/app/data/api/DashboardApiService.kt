package com.fintrack.app.data.api

import com.fintrack.app.data.models.ApiResponse
import com.fintrack.app.data.models.DashboardSummaryResponse
import retrofit2.Response
import retrofit2.http.GET

interface DashboardApiService {
    @GET("/api/v1/dashboard/summary")
    suspend fun getSummary(): Response<ApiResponse<DashboardSummaryResponse>>
}
