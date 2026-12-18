package com.fintrack.app.data.repository

import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.models.*
import com.fintrack.app.data.storage.TokenManager
import com.google.gson.JsonParser
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.OkHttpClient
import okhttp3.Request
import retrofit2.Response
import java.util.concurrent.TimeUnit

fun extractErrorMessage(response: Response<*>): String {
    val errorStr = response.errorBody()?.string() ?: return "Request failed (HTTP ${response.code()})"
    return try {
        val jsonElement = JsonParser.parseString(errorStr)
        if (jsonElement.isJsonObject) {
            val obj = jsonElement.asJsonObject
            if (obj.has("detail")) {
                val detail = obj.get("detail")
                if (detail.isJsonPrimitive) {
                    detail.asString
                } else if (detail.isJsonArray) {
                    detail.asJsonArray.firstOrNull()?.asJsonObject?.get("msg")?.asString ?: "Validation error"
                } else {
                    "Request error (${response.code()})"
                }
            } else if (obj.has("error")) {
                val err = obj.get("error")
                if (err.isJsonObject) {
                    err.asJsonObject.get("message")?.asString ?: "Server error"
                } else if (err.isJsonPrimitive) {
                    err.asString
                } else {
                    "Server error (${response.code()})"
                }
            } else if (obj.has("message")) {
                obj.get("message")?.asString ?: "Error"
            } else {
                errorStr
            }
        } else {
            errorStr
        }
    } catch (e: Exception) {
        errorStr
    }
}

class AuthRepository(private val tokenManager: TokenManager) {

    fun getBaseUrl(): String = tokenManager.getBaseUrl()

    fun setBaseUrl(url: String) {
        var cleanUrl = url.trim()
        if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
            cleanUrl = "http://$cleanUrl"
        }
        tokenManager.setBaseUrl(cleanUrl)
        ApiClient.updateBaseUrl()
    }

    suspend fun testConnection(targetUrl: String): Result<Boolean> = withContext(Dispatchers.IO) {
        try {
            var cleanUrl = targetUrl.trim()
            if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
                cleanUrl = "http://$cleanUrl"
            }
            val healthUrl = cleanUrl.trimEnd('/') + "/health"
            val client = OkHttpClient.Builder()
                .connectTimeout(5, TimeUnit.SECONDS)
                .readTimeout(5, TimeUnit.SECONDS)
                .build()

            val request = Request.Builder().url(healthUrl).get().build()
            val response = client.newCall(request).execute()
            if (response.isSuccessful || response.code in 200..404) {
                Result.success(true)
            } else {
                Result.failure(Exception("Server returned status HTTP ${response.code}"))
            }
        } catch (e: Exception) {
            Result.failure(Exception("Cannot reach $targetUrl: ${e.localizedMessage ?: "Connection refused"}"))
        }
    }

    suspend fun login(email: String, pass: String): Result<TokenResponse> {
        return try {
            val response = ApiClient.authApi.login(LoginRequest(email.trim(), pass))
            if (response.isSuccessful && response.body()?.data != null) {
                val tokenResp = response.body()!!.data!!
                val refreshToken = tokenResp.refreshToken ?: tokenResp.accessToken
                tokenManager.saveTokens(tokenResp.accessToken, refreshToken)
                tokenResp.user?.let { tokenManager.saveUser(it) }
                Result.success(tokenResp)
            } else {
                val errorMsg = extractErrorMessage(response)
                Result.failure(Exception(errorMsg))
            }
        } catch (e: Exception) {
            val currentUrl = tokenManager.getBaseUrl()
            val msg = if (e.message?.contains("Failed to connect") == true || e.message?.contains("timeout") == true || e.message?.contains("ECONNREFUSED") == true) {
                "Cannot connect to backend server at $currentUrl.\n\nTip: If you are using a physical phone, tap ⚙️ Server URL above and enter your PC's Wi-Fi IP (e.g. http://192.168.1.13:8000)."
            } else {
                e.message ?: "Network error"
            }
            Result.failure(Exception(msg))
        }
    }

    suspend fun register(fullName: String, email: String, pass: String): Result<TokenResponse> {
        return try {
            val response = ApiClient.authApi.register(RegisterRequest(fullName.trim().ifBlank { null }, email.trim(), pass))
            if (response.isSuccessful && response.body()?.data != null) {
                val tokenResp = response.body()!!.data!!
                val refreshToken = tokenResp.refreshToken ?: tokenResp.accessToken
                tokenManager.saveTokens(tokenResp.accessToken, refreshToken)
                tokenResp.user?.let { tokenManager.saveUser(it) }
                Result.success(tokenResp)
            } else {
                val errorMsg = extractErrorMessage(response)
                Result.failure(Exception(errorMsg))
            }
        } catch (e: Exception) {
            val currentUrl = tokenManager.getBaseUrl()
            val msg = if (e.message?.contains("Failed to connect") == true || e.message?.contains("timeout") == true) {
                "Cannot connect to backend server at $currentUrl.\n\nTip: If testing on a physical phone, tap ⚙️ Server URL and set your PC Wi-Fi IP (e.g. http://192.168.1.13:8000)."
            } else {
                e.message ?: "Registration network error"
            }
            Result.failure(Exception(msg))
        }
    }

    suspend fun googleLogin(idToken: String): Result<TokenResponse> {
        return try {
            val response = ApiClient.authApi.googleAuth(GoogleAuthRequest(credential = idToken, idToken = idToken))
            if (response.isSuccessful && response.body()?.data != null) {
                val tokenResp = response.body()!!.data!!
                val refreshToken = tokenResp.refreshToken ?: tokenResp.accessToken
                tokenManager.saveTokens(tokenResp.accessToken, refreshToken)
                tokenResp.user?.let { tokenManager.saveUser(it) }
                Result.success(tokenResp)
            } else {
                val errorMsg = extractErrorMessage(response)
                Result.failure(Exception(errorMsg))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun forgotPassword(email: String): Result<String> {
        return try {
            val response = ApiClient.authApi.forgotPassword(ForgotPasswordRequest(email.trim()))
            if (response.isSuccessful) {
                Result.success(response.body()?.message ?: "Reset instructions sent")
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun resetPassword(email: String, token: String, newPass: String): Result<String> {
        return try {
            val response = ApiClient.authApi.resetPassword(ResetPasswordRequest(email.trim(), token.trim(), newPass))
            if (response.isSuccessful) {
                Result.success(response.body()?.message ?: "Password reset successfully")
            } else {
                Result.failure(Exception(extractErrorMessage(response)))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    suspend fun fetchCurrentUser(): Result<UserResponse> {
        return try {
            val response = ApiClient.authApi.getCurrentUser()
            if (response.isSuccessful && response.body()?.data != null) {
                val user = response.body()!!.data!!
                tokenManager.saveUser(user)
                Result.success(user)
            } else {
                Result.failure(Exception("Could not fetch user"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun logout() {
        tokenManager.clear()
    }

    fun isLoggedIn(): Boolean = tokenManager.isLoggedIn()

    fun getStoredUser(): UserResponse? = tokenManager.getUser()
}
