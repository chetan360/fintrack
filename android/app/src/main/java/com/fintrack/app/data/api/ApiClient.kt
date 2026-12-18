package com.fintrack.app.data.api

import com.fintrack.app.data.storage.TokenManager
import okhttp3.Authenticator
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.Route
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {
    private var tokenManager: TokenManager? = null
    private var retrofit: Retrofit? = null

    fun initialize(tm: TokenManager) {
        tokenManager = tm
        buildRetrofit()
    }

    fun updateBaseUrl() {
        buildRetrofit()
    }

    private fun buildRetrofit() {
        val tm = tokenManager ?: return

        val loggingInterceptor = HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }

        val authInterceptor = Interceptor { chain ->
            val originalRequest = chain.request()
            val token = tm.getAccessToken()

            val requestBuilder = originalRequest.newBuilder()
            if (!token.isNullOrBlank() && !originalRequest.url.encodedPath.contains("/auth/login") &&
                !originalRequest.url.encodedPath.contains("/auth/register") &&
                !originalRequest.url.encodedPath.contains("/auth/google")
            ) {
                requestBuilder.header("Authorization", "Bearer $token")
            }

            chain.proceed(requestBuilder.build())
        }

        val tokenAuthenticator = Authenticator { _, response ->
            val refreshToken = tm.getRefreshToken()
            if (refreshToken.isNullOrBlank()) {
                tm.clear()
                return@Authenticator null
            }

            // Only retry once to prevent infinite loop
            if (responseCount(response) >= 2) {
                return@Authenticator null
            }

            // Synchronously refresh token
            val refreshClient = OkHttpClient.Builder()
                .connectTimeout(10, TimeUnit.SECONDS)
                .build()

            val refreshRetrofit = Retrofit.Builder()
                .baseUrl(tm.getBaseUrl().trimEnd('/') + "/")
                .addConverterFactory(GsonConverterFactory.create())
                .client(refreshClient)
                .build()

            val authService = refreshRetrofit.create(AuthApiService::class.java)
            val refreshCall = kotlinx.coroutines.runBlocking {
                try {
                    authService.refreshToken(mapOf("refresh_token" to refreshToken))
                } catch (e: Exception) {
                    null
                }
            }

            if (refreshCall != null && refreshCall.isSuccessful && refreshCall.body()?.data != null) {
                val newTokens = refreshCall.body()!!.data!!
                val newRefresh = newTokens.refreshToken ?: refreshToken
                tm.saveTokens(newTokens.accessToken, newRefresh)
                response.request.newBuilder()
                    .header("Authorization", "Bearer ${newTokens.accessToken}")
                    .build()
            } else {
                tm.clear()
                null
            }
        }

        val okHttpClient = OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .addInterceptor(loggingInterceptor)
            .authenticator(tokenAuthenticator)
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(60, TimeUnit.SECONDS)
            .build()

        var baseUrl = tm.getBaseUrl().trim()
        if (!baseUrl.endsWith("/")) {
            baseUrl += "/"
        }

        retrofit = Retrofit.Builder()
            .baseUrl(baseUrl)
            .addConverterFactory(GsonConverterFactory.create())
            .client(okHttpClient)
            .build()
    }

    private fun responseCount(response: Response): Int {
        var count = 1
        var priorResponse = response.priorResponse
        while (priorResponse != null) {
            count++
            priorResponse = priorResponse.priorResponse
        }
        return count
    }

    val authApi: AuthApiService
        get() = retrofit!!.create(AuthApiService::class.java)

    val expenseApi: ExpenseApiService
        get() = retrofit!!.create(ExpenseApiService::class.java)

    val categoryApi: CategoryApiService
        get() = retrofit!!.create(CategoryApiService::class.java)

    val budgetApi: BudgetApiService
        get() = retrofit!!.create(BudgetApiService::class.java)

    val dashboardApi: DashboardApiService
        get() = retrofit!!.create(DashboardApiService::class.java)

    val aiApi: AIApiService
        get() = retrofit!!.create(AIApiService::class.java)
}
