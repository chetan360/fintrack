package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.DashboardSummaryResponse

class DashboardRepository {
    suspend fun getSummary(month: String? = null): Result<DashboardSummaryResponse> {
        return try {
            val response = ApiClient.dashboardApi.getSummary()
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
