package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.CategoryResponse
import com.fintrack.app.data.models.ExpenseResponse
import com.fintrack.app.data.repository.CategoryRepository
import com.fintrack.app.data.repository.ExpenseRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

data class ExpenseUiState(
    val isLoading: Boolean = false,
    val expenses: List<ExpenseResponse> = emptyList(),
    val categories: List<CategoryResponse> = emptyList(),
    val selectedCategory: CategoryResponse? = null,
    val searchQuery: String = "",
    val selectedPaymentMode: String? = null,
    val errorMessage: String? = null,
    val isSaving: Boolean = false
)

class ExpenseViewModel(
    private val expenseRepository: ExpenseRepository,
    private val categoryRepository: CategoryRepository
) : ViewModel() {
    private val _uiState = MutableStateFlow(ExpenseUiState())
    val uiState = _uiState.asStateFlow()

    init {
        loadData()
    }

    fun loadData() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val catRes = categoryRepository.getCategories()
            val expRes = expenseRepository.getExpenses(
                limit = 200,
                categoryId = _uiState.value.selectedCategory?.id,
                paymentMode = _uiState.value.selectedPaymentMode,
                search = _uiState.value.searchQuery.ifBlank { null }
            )

            _uiState.value = _uiState.value.copy(
                isLoading = false,
                categories = catRes.getOrNull() ?: _uiState.value.categories,
                expenses = expRes.getOrNull() ?: emptyList(),
                errorMessage = expRes.exceptionOrNull()?.message
            )
        }
    }

    fun search(query: String) {
        _uiState.value = _uiState.value.copy(searchQuery = query)
        loadData()
    }

    fun filterCategory(category: CategoryResponse?) {
        _uiState.value = _uiState.value.copy(selectedCategory = category)
        loadData()
    }

    fun filterPaymentMode(mode: String?) {
        _uiState.value = _uiState.value.copy(selectedPaymentMode = mode)
        loadData()
    }

    fun createExpense(
        title: String,
        amount: Double,
        date: String,
        categoryId: String,
        notes: String?,
        paymentMode: String,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val result = expenseRepository.createExpense(title, amount, date, categoryId, notes, paymentMode)
            if (result.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadData()
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to save expense"
                )
            }
        }
    }

    fun updateExpense(
        id: String,
        title: String?,
        amount: Double?,
        date: String?,
        categoryId: String?,
        notes: String?,
        paymentMode: String?,
        onSuccess: () -> Unit
    ) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val result = expenseRepository.updateExpense(id, title, amount, date, categoryId, notes, paymentMode)
            if (result.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadData()
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to update expense"
                )
            }
        }
    }

    fun deleteExpense(id: String) {
        viewModelScope.launch {
            val result = expenseRepository.deleteExpense(id)
            if (result.isSuccess) {
                loadData()
            } else {
                _uiState.value = _uiState.value.copy(
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to delete"
                )
            }
        }
    }
}
