package com.fintrack.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import com.fintrack.app.data.repository.*
import com.fintrack.app.ui.navigation.NavGraph
import com.fintrack.app.ui.theme.FinTrackTheme
import com.fintrack.app.ui.viewmodels.*

class MainActivity : FragmentActivity() {

    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { _ ->
        // Permissions handled
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val app = application as FinTrackApplication
        val tokenManager = app.tokenManager

        // Instantiate Repositories
        val authRepository = AuthRepository(tokenManager)
        val categoryRepository = CategoryRepository()
        val expenseRepository = ExpenseRepository()
        val budgetRepository = BudgetRepository()
        val dashboardRepository = DashboardRepository()
        val aiRepository = AIRepository()
        val backupRepository = BackupRepository(tokenManager, categoryRepository, expenseRepository, budgetRepository)

        // Instantiate ViewModels
        val authViewModel = AuthViewModel(authRepository)
        val dashboardViewModel = DashboardViewModel(dashboardRepository, aiRepository)
        val expenseViewModel = ExpenseViewModel(expenseRepository, categoryRepository)
        val budgetViewModel = BudgetViewModel(budgetRepository, categoryRepository)
        val categoryViewModel = CategoryViewModel(categoryRepository)
        val aiViewModel = AIViewModel(aiRepository)
        val backupViewModel = BackupViewModel(backupRepository)

        requestAppPermissions()

        setContent {
            FinTrackTheme {
                NavGraph(
                    authViewModel = authViewModel,
                    dashboardViewModel = dashboardViewModel,
                    expenseViewModel = expenseViewModel,
                    budgetViewModel = budgetViewModel,
                    categoryViewModel = categoryViewModel,
                    aiViewModel = aiViewModel,
                    backupViewModel = backupViewModel,
                    tokenManager = tokenManager
                )
            }
        }
    }

    private fun requestAppPermissions() {
        val permissions = mutableListOf(
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissions.add(Manifest.permission.READ_MEDIA_IMAGES)
        } else {
            permissions.add(Manifest.permission.READ_EXTERNAL_STORAGE)
        }

        val needed = permissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (needed.isNotEmpty()) {
            requestPermissionLauncher.launch(needed.toTypedArray())
        }
    }
}
