package com.fintrack.app.ui.viewmodels

import android.content.Context
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.fintrack.app.data.repository.BackupRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.io.File

data class BackupUiState(
    val isBackingUp: Boolean = false,
    val isRestoring: Boolean = false,
    val generatedBackupFile: File? = null,
    val lastRestoreSummary: BackupRepository.RestoreSummary? = null,
    val errorMessage: String? = null,
    val successMessage: String? = null
)

class BackupViewModel(private val backupRepository: BackupRepository) : ViewModel() {
    private val _uiState = MutableStateFlow(BackupUiState())
    val uiState = _uiState.asStateFlow()

    fun createBackup(context: Context, password: String? = null, onReady: (File) -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isBackingUp = true, errorMessage = null, successMessage = null)
            val result = backupRepository.createEncryptedBackup(context, password)
            if (result.isSuccess) {
                val file = result.getOrThrow()
                _uiState.value = _uiState.value.copy(
                    isBackingUp = false,
                    generatedBackupFile = file,
                    successMessage = "Encrypted backup created successfully (${file.name})"
                )
                onReady(file)
            } else {
                _uiState.value = _uiState.value.copy(
                    isBackingUp = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to generate backup"
                )
            }
        }
    }

    fun restoreBackup(bytes: ByteArray, password: String? = null, onComplete: (BackupRepository.RestoreSummary) -> Unit) {
        viewModelScope.launch {
            _uiState.value = _uiState.value.copy(isRestoring = true, errorMessage = null, successMessage = null)
            val result = backupRepository.restoreEncryptedBackup(bytes, password)
            if (result.isSuccess) {
                val summary = result.getOrThrow()
                _uiState.value = _uiState.value.copy(
                    isRestoring = false,
                    lastRestoreSummary = summary,
                    successMessage = "Restored ${summary.expensesRestored} expenses across ${summary.categoriesRestored} categories!"
                )
                onComplete(summary)
            } else {
                _uiState.value = _uiState.value.copy(
                    isRestoring = false,
                    errorMessage = result.exceptionOrNull()?.message ?: "Failed to restore from backup file. Check password or file integrity."
                )
            }
        }
    }

    fun clearMessages() {
        _uiState.value = _uiState.value.copy(errorMessage = null, successMessage = null)
    }
}
