package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.BudgetStatusResponse
import com.fintrack.app.data.models.CategoryResponse
import com.fintrack.app.data.repository.BudgetRepository
import com.fintrack.app.data.repository.CategoryRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

data class BudgetUiState(
    val isLoading: Boolean = false,
    val budgetStatus: BudgetStatusResponse? = null,
    val categories: List<CategoryResponse> = emptyList(),
    val currentMonth: String = SimpleDateFormat("yyyy-MM", Locale.getDefault()).format(Date()),
    val errorMessage: String? = null,
    val isSaving: Boolean = false
)

class BudgetViewModel(
    private val budgetRepository: BudgetRepository,
    private val categoryRepository: CategoryRepository
) : ViewModel() {
    private val _uiState = MutableStateFlow(BudgetUiState())
    val uiState = _uiState.asStateFlow()

    init {
        loadBudgetData()
    }

    fun loadBudgetData(month: String? = null) {
        val targetMonth = month ?: _uiState.value.currentMonth
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null, currentMonth = targetMonth)

            val statusRes = budgetRepository.getBudgetStatus(targetMonth)
            val catRes = categoryRepository.getCategories()

            _uiState.value = _uiState.value.copy(
                isLoading = false,
                budgetStatus = statusRes.getOrNull(),
                categories = catRes.getOrNull() ?: emptyList(),
                errorMessage = statusRes.exceptionOrNull()?.message
            )
        }
    }

    fun setOverallBudget(amount: Double, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val res = budgetRepository.setBudget(
                month = _uiState.value.currentMonth,
                amount = amount,
                categoryId = null
            )
            if (res.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadBudgetData(_uiState.value.currentMonth)
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to set budget"
                )
            }
        }
    }

    fun setCategoryBudget(categoryId: String, amount: Double, onSuccess: () -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val res = budgetRepository.setBudget(
                month = _uiState.value.currentMonth,
                amount = amount,
                categoryId = categoryId
            )
            if (res.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadBudgetData(_uiState.value.currentMonth)
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to set category budget"
                )
            }
        }
    }
}
