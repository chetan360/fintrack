package com.fintrack.app.data.api

import com.fintrack.app.data.models.*
import retrofit2.Response
import retrofit2.http.*

interface AuthApiService {
    @POST("/api/v1/auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<ApiResponse<TokenResponse>>

    @POST("/api/v1/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<ApiResponse<TokenResponse>>

    @POST("/api/v1/auth/google")
    suspend fun googleAuth(@Body request: GoogleAuthRequest): Response<ApiResponse<TokenResponse>>

    @POST("/api/v1/auth/refresh")
    suspend fun refreshToken(@Body refreshTokenBody: Map<String, String>): Response<ApiResponse<TokenResponse>>

    @POST("/api/v1/auth/logout")
    suspend fun logout(): Response<ApiResponse<MessageResponse>>

    @POST("/api/v1/auth/forgot-password")
    suspend fun forgotPassword(@Body request: ForgotPasswordRequest): Response<ApiResponse<MessageResponse>>

    @POST("/api/v1/auth/reset-password")
    suspend fun resetPassword(@Body request: ResetPasswordRequest): Response<ApiResponse<MessageResponse>>

    @GET("/api/v1/auth/me")
    suspend fun getCurrentUser(): Response<ApiResponse<UserResponse>>
}
