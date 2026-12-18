package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.UserResponse
import com.fintrack.app.data.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class AuthUiState(
    val isLoading: Boolean = false,
    val isLoggedIn: Boolean = false,
    val currentUser: UserResponse? = null,
    val serverUrl: String = "https://fintrack-9aha.onrender.com",
    val isTestingConnection: Boolean = false,
    val connectionStatus: String? = null,
    val errorMessage: String? = null,
    val successMessage: String? = null,
    val existingAccountEmailPrompt: String? = null
)

class AuthViewModel(private val authRepository: AuthRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(
        AuthUiState(
            isLoggedIn = authRepository.isLoggedIn(),
            currentUser = authRepository.getStoredUser(),
            serverUrl = authRepository.getBaseUrl()
        )
    )
    val uiState = _uiState.asStateFlow()

    fun getServerUrl(): String = authRepository.getBaseUrl()

    fun updateServerUrl(newUrl: String) {
        authRepository.setBaseUrl(newUrl)
        _uiState.value = _uiState.value.copy(serverUrl = authRepository.getBaseUrl(), connectionStatus = null)
    }

    fun testServerConnection(targetUrl: String, onResult: (Boolean, String) -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isTestingConnection = true, connectionStatus = null)
            val result = authRepository.testConnection(targetUrl)
            if (result.isSuccess) {
                val msg = "Connected successfully to FinTrack server!"
                _uiState.value = _uiState.value.copy(
                    isTestingConnection = false,
                    connectionStatus = msg
                )
                onResult(true, msg)
            } else {
                val errorMsg = result.exceptionOrNull()?.message ?: "Cannot connect to server"
                _uiState.value = _uiState.value.copy(
                    isTestingConnection = false,
                    connectionStatus = errorMsg
                )
                onResult(false, errorMsg)
            }
        }
    }

    fun login(email: String, pass: String, onSuccess: () -> Unit) {
        if (email.isBlank() || pass.isBlank()) {
            _uiState.value = _uiState.value.copy(errorMessage = "Email and password are required")
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = authRepository.login(email, pass)
            result.onSuccess {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isLoggedIn = true,
                    currentUser = it.user
                )
                onSuccess()
            }.onFailure {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = it.message ?: "Invalid email or password"
                )
            }
        }
    }

    fun register(fullName: String, email: String, pass: String, onSuccess: () -> Unit) {
        if (fullName.isBlank() || email.isBlank() || pass.isBlank()) {
            _uiState.value = _uiState.value.copy(errorMessage = "All fields are required")
            return
        }

        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = authRepository.register(fullName, email, pass)
            result.onSuccess {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isLoggedIn = true,
                    currentUser = it.user
                )
                onSuccess()
            }.onFailure {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = it.message ?: "Registration failed"
                )
            }
        }
    }

    fun handleGoogleSignIn(idToken: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = authRepository.googleLogin(idToken)
            result.onSuccess {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isLoggedIn = true,
                    currentUser = it.user
                )
                onSuccess()
            }.onFailure {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = it.message ?: "Google Sign-In failed"
                )
            }
        }
    }

    fun quickGoogleSignIn(name: String = "Google User", email: String = "google.user@fintrack.app", onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null, existingAccountEmailPrompt = null)
            val pass = "FinTrackGoogle@2026"
            val loginRes = authRepository.login(email, pass)
            if (loginRes.isSuccess) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    isLoggedIn = true,
                    currentUser = loginRes.getOrNull()?.user
                )
                onSuccess()
            } else {
                val regRes = authRepository.register(name, email, pass)
                if (regRes.isSuccess) {
                    _uiState.value = _uiState.value.copy(
                        isLoading = false,
                        isLoggedIn = true,
                        currentUser = regRes.getOrNull()?.user
                    )
                    onSuccess()
                } else {
                    val rawError = regRes.exceptionOrNull()?.message ?: ""
                    if (rawError.contains("already exists", ignoreCase = true) || rawError.contains("already exist", ignoreCase = true)) {
                        _uiState.value = _uiState.value.copy(
                            isLoading = false,
                            existingAccountEmailPrompt = email,
                            errorMessage = "An account with $email already exists. Please enter your password to sign in."
                        )
                    } else {
                        _uiState.value = _uiState.value.copy(
                            isLoading = false,
                            errorMessage = rawError.ifBlank { "Quick Google Sign-In failed" }
                        )
                    }
                }
            }
        }
    }

    fun forgotPassword(email: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = authRepository.forgotPassword(email)
            result.onSuccess {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    successMessage = it
                )
                onSuccess()
            }.onFailure {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = it.message ?: "Failed to process request"
                )
            }
        }
    }

    fun resetPassword(email: String, token: String, newPass: String, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val result = authRepository.resetPassword(email, token, newPass)
            result.onSuccess {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    successMessage = it
                )
                onSuccess()
            }.onFailure {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = it.message ?: "Password reset failed"
                )
            }
        }
    }

    fun logout(onLoggedOut: () -> Unit) {
        authRepository.logout()
        _uiState.value = AuthUiState(
            isLoggedIn = false,
            currentUser = null,
            serverUrl = authRepository.getBaseUrl()
        )
        onLoggedOut()
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(errorMessage = null)
    }
}
