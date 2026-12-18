package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.CategoryCreateRequest
import com.fintrack.app.data.models.CategoryResponse

class CategoryRepository {
    suspend fun getCategories(): Result<List<CategoryResponse>> {
        return try {
            val response = ApiClient.categoryApi.getCategories()
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data ?: emptyList())
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun createCategory(name: String, icon: String = "Tag", color: String = "#10B981"): Result<CategoryResponse> {
        return try {
            val response = ApiClient.categoryApi.createCategory(CategoryCreateRequest(name = name.trim()))
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun updateCategory(id: String, name: String, icon: String = "Tag", color: String = "#10B981"): Result<CategoryResponse> {
        return try {
            val response = ApiClient.categoryApi.updateCategory(id, CategoryCreateRequest(name = name.trim()))
            if (response.isSuccessful && response.body()?.data != null) {
                Result.success(response.body()!!.data!!)
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun deleteCategory(id: String, reassignToId: String? = null): Result<String> {
        return try {
            val response = ApiClient.categoryApi.deleteCategory(id, reassignToId)
            if (response.isSuccessful) {
                Result.success("Category deleted")
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
