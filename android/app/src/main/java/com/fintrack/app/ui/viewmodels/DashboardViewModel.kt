package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.AIForecastResponse
import com.fintrack.app.data.models.DashboardSummaryResponse
import com.fintrack.app.data.repository.AIRepository
import com.fintrack.app.data.repository.DashboardRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

data class DashboardUiState(
    val isLoading: Boolean = false,
    val summary: DashboardSummaryResponse = DashboardSummaryResponse(),
    val forecast: AIForecastResponse? = null,
    val selectedMonth: String = SimpleDateFormat("yyyy-MM", Locale.getDefault()).format(Date()),
    val errorMessage: String? = null
)

class DashboardViewModel(
    private val dashboardRepository: DashboardRepository,
    private val aiRepository: AIRepository
) : ViewModel() {
    private val _uiState = MutableStateFlow(DashboardUiState())
    val uiState = _uiState.asStateFlow()

    init {
        loadDashboard()
    }

    fun loadDashboard(month: String? = null) {
        val targetMonth = month ?: _uiState.value.selectedMonth
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null, selectedMonth = targetMonth)

            val summaryRes = dashboardRepository.getSummary(targetMonth)
            val forecastRes = aiRepository.getSpendingForecast(targetMonth)

            if (summaryRes.isSuccess) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    summary = summaryRes.getOrThrow(),
                    forecast = forecastRes.getOrNull()
                )
            } else {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = summaryRes.exceptionOrNull()?.message ?: "Failed to load dashboard"
                )
            }
        }
    }

    fun refresh() {
        loadDashboard(_uiState.value.selectedMonth)
    }
}
