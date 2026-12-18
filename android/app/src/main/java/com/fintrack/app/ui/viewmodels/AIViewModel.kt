package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.*
import com.fintrack.app.data.repository.AIRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.io.File

data class AIUiState(
    val isScanning: Boolean = false,
    val isParsing: Boolean = false,
    val isChatLoading: Boolean = false,
    val chatMessages: List<AIChatMessage> = listOf(
        AIChatMessage(
            role = "assistant",
            content = "Hello! I am your FinTrack AI Financial Advisor. Ask me anything about your spending trends, category budgets, or savings opportunities."
        )
    ),
    val suggestions: List<String> = listOf(
        "Where can I save ₹2,000 this month?",
        "What is my highest expense category?",
        "How is my daily spending pacing?",
        "Show my top 3 expenses recently"
    ),
    val lastScannedReceipt: ReceiptScanResponse? = null,
    val lastParsedExpense: ExpenseParseResponse? = null,
    val forecast: AIForecastResponse? = null,
    val errorMessage: String? = null
)

class AIViewModel(private val aiRepository: AIRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(AIUiState())
    val uiState = _uiState.asStateFlow()

    fun scanReceiptImage(file: File, onComplete: (ReceiptScanResponse) -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isScanning = true, errorMessage = null)
            val result = aiRepository.scanReceipt(file)
            if (result.isSuccess) {
                val scanData = result.getOrThrow()
                _uiState.value = _uiState.value.copy(
                    isScanning = false,
                    lastScannedReceipt = scanData
                )
                onComplete(scanData)
            } else {
                _uiState.value = _uiState.value.copy(
                    isScanning = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to scan receipt image"
                )
            }
        }
    }

    fun parseVoiceOrText(text: String, onComplete: (ExpenseParseResponse) -> Unit) {
        if (text.isBlank()) return
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isParsing = true, errorMessage = null)
            val result = aiRepository.parseExpense(text)
            if (result.isSuccess) {
                val parsed = result.getOrThrow()
                _uiState.value = _uiState.value.copy(
                    isParsing = false,
                    lastParsedExpense = parsed
                )
                onComplete(parsed)
            } else {
                _uiState.value = _uiState.value.copy(
                    isParsing = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to parse natural language expense"
                )
            }
        }
    }

    fun sendChatMessage(userText: String) {
        if (userText.isBlank()) return

        val updatedMessages = _uiState.value.chatMessages + AIChatMessage(role = "user", content = userText)
        _uiState.value = _uiState.value.copy(
            chatMessages = updatedMessages,
            isChatLoading = true,
            errorMessage = null
        )

        viewModelScope.launch {
            val result = aiRepository.chatWithAdvisor(userText, updatedMessages)
            if (result.isSuccess) {
                val resp = result.getOrThrow()
                val newMessages = updatedMessages + AIChatMessage(role = "assistant", content = resp.reply)
                _uiState.value = _uiState.value.copy(
                    chatMessages = newMessages,
                    suggestions = if (resp.suggestions.isNotEmpty()) resp.suggestions else _uiState.value.suggestions,
                    isChatLoading = false
                )
            } else {
                val errorMsg = result.exceptionOrNull()?.message ?: "AI Advisor connection error"
                val newMessages = updatedMessages + AIChatMessage(
                    role = "assistant",
                    content = "⚠️ $errorMsg. Please check your network or try again."
                )
                _uiState.value = _uiState.value.copy(
                    chatMessages = newMessages,
                    isChatLoading = false
                )
            }
        }
    }

    fun clearError() {
        _uiState.value = _uiState.value.copy(errorMessage = null)
    }
}
