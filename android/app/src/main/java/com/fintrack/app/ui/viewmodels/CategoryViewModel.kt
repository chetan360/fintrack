package com.fintrack.app.ui.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.models.CategoryResponse
import com.fintrack.app.data.repository.CategoryRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

data class CategoryUiState(
    val isLoading: Boolean = false,
    val categories: List<CategoryResponse> = emptyList(),
    val errorMessage: String? = null,
    val isSaving: Boolean = false
)

class CategoryViewModel(private val categoryRepository: CategoryRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(CategoryUiState())
    val uiState = _uiState.asStateFlow()

    init {
        loadCategories()
    }

    fun loadCategories() {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isLoading = true, errorMessage = null)
            val res = categoryRepository.getCategories()
            if (res.isSuccess) {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    categories = res.getOrThrow()
                )
            } else {
                _uiState.value = _uiState.value.copy(
                    isLoading = false,
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to load categories"
                )
            }
        }
    }

    fun createCategory(name: String, icon: String = "Tag", color: String = "#10B981", onSuccess: () -> Unit) {
        if (name.isBlank()) return
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val res = categoryRepository.createCategory(name, icon, color)
            if (res.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadCategories()
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to create category"
                )
            }
        }
    }

    fun updateCategory(id: String, name: String, icon: String = "Tag", color: String = "#10B981", onSuccess: () -> Unit) {
        if (name.isBlank()) return
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isSaving = true, errorMessage = null)
            val res = categoryRepository.updateCategory(id, name, icon, color)
            if (res.isSuccess) {
                _uiState.value = _uiState.value.copy(isSaving = false)
                loadCategories()
                onSuccess()
            } else {
                _uiState.value = _uiState.value.copy(
                    isSaving = false,
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to update category"
                )
            }
        }
    }

    fun deleteCategory(id: String) {
        viewModelScope.launch {
            val res = categoryRepository.deleteCategory(id)
            if (res.isSuccess) {
                loadCategories()
            } else {
                _uiState.value = _uiState.value.copy(
                    errorMessage = res.exceptionOrNull()?.message ?: "Failed to delete category"
                )
            }
        }
    }
}
