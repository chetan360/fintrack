package com.fintrack.app.ui.navigation

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.fintrack.app.data.models.ExpenseResponse
import com.fintrack.app.data.storage.TokenManager
import com.fintrack.app.ui.components.FloatingBottomNavBar
import com.fintrack.app.ui.screens.ai.AIAdvisorChatScreen
import com.fintrack.app.ui.screens.auth.BiometricLockScreen
import com.fintrack.app.ui.screens.auth.ForgotPasswordScreen
import com.fintrack.app.ui.screens.auth.LoginScreen
import com.fintrack.app.ui.screens.auth.RegisterScreen
import com.fintrack.app.ui.screens.backup.BackupRestoreScreen
import com.fintrack.app.ui.screens.budgets.BudgetScreen
import com.fintrack.app.ui.screens.dashboard.DashboardScreen
import com.fintrack.app.ui.screens.expenses.ExpenseBottomSheet
import com.fintrack.app.ui.screens.expenses.ExpensesScreen
import com.fintrack.app.ui.screens.expenses.ReceiptScannerSheet
import com.fintrack.app.ui.screens.expenses.VoiceQuickAddDialog
import com.fintrack.app.ui.screens.settings.CategoryManagerScreen
import com.fintrack.app.ui.screens.settings.SettingsScreen
import com.fintrack.app.ui.viewmodels.*

@Composable
fun NavGraph(
    navController: NavHostController = rememberNavController(),
    authViewModel: AuthViewModel,
    dashboardViewModel: DashboardViewModel,
    expenseViewModel: ExpenseViewModel,
    budgetViewModel: BudgetViewModel,
    categoryViewModel: CategoryViewModel,
    aiViewModel: AIViewModel,
    backupViewModel: BackupViewModel,
    tokenManager: TokenManager
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route ?: Screen.Login.route

    val authState by authViewModel.uiState.collectAsState()
    val expenseState by expenseViewModel.uiState.collectAsState()

    // Biometric Unlock State
    var isAppUnlocked by remember {
        mutableStateOf(!tokenManager.isLoggedIn() || !tokenManager.isBiometricEnabled())
    }

    // Global Modal States
    var showAddExpenseSheet by remember { mutableStateOf(false) }
    var expenseToEdit by remember { mutableStateOf<ExpenseResponse?>(null) }
    var showReceiptScannerSheet by remember { mutableStateOf(false) }
    var showVoiceQuickAddDialog by remember { mutableStateOf(false) }

    val mainRoutes = setOf(
        Screen.Dashboard.route,
        Screen.Expenses.route,
        Screen.Budgets.route,
        Screen.AIAdvisor.route,
        Screen.Settings.route
    )

    val startDestination = if (authState.isLoggedIn) Screen.Dashboard.route else Screen.Login.route

    // If Biometric Lock is enabled and user is not unlocked yet, show BiometricLockScreen
    if (!isAppUnlocked && authState.isLoggedIn && tokenManager.isBiometricEnabled()) {
        BiometricLockScreen(
            tokenManager = tokenManager,
            authViewModel = authViewModel,
            onUnlocked = {
                isAppUnlocked = true
                dashboardViewModel.refresh()
            },
            onLogout = {
                isAppUnlocked = true
                navController.navigate(Screen.Login.route) {
                    popUpTo(0) { inclusive = true }
                }
            }
        )
        return
    }

    Scaffold(
        containerColor = Color(0xFF0B0F17),
        bottomBar = {
            if (currentRoute in mainRoutes) {
                FloatingBottomNavBar(
                    currentRoute = currentRoute,
                    onNavigate = { route ->
                        navController.navigate(route) {
                            popUpTo(Screen.Dashboard.route) { saveState = true }
                            launchSingleTop = true
                            restoreState = true
                        }
                    }
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(bottom = if (currentRoute in mainRoutes) innerPadding.calculateBottomPadding() else 0.dp)
        ) {
            NavHost(
                navController = navController,
                startDestination = startDestination
            ) {
                // --- AUTH SCREENS ---
                composable(Screen.Login.route) {
                    LoginScreen(
                        viewModel = authViewModel,
                        onNavigateToRegister = { navController.navigate(Screen.Register.route) },
                        onNavigateToForgotPassword = { navController.navigate(Screen.ForgotPassword.route) },
                        onLoginSuccess = {
                            isAppUnlocked = true
                            navController.navigate(Screen.Dashboard.route) {
                                popUpTo(Screen.Login.route) { inclusive = true }
                            }
                            dashboardViewModel.refresh()
                            expenseViewModel.loadData()
                            budgetViewModel.loadBudgetData()
                        }
                    )
                }

                composable(Screen.Register.route) {
                    RegisterScreen(
                        viewModel = authViewModel,
                        onNavigateToLogin = { navController.popBackStack() },
                        onRegisterSuccess = {
                            isAppUnlocked = true
                            navController.navigate(Screen.Dashboard.route) {
                                popUpTo(Screen.Login.route) { inclusive = true }
                            }
                            dashboardViewModel.refresh()
                            expenseViewModel.loadData()
                            budgetViewModel.loadBudgetData()
                        }
                    )
                }

                composable(Screen.ForgotPassword.route) {
                    ForgotPasswordScreen(
                        viewModel = authViewModel,
                        onNavigateToLogin = { navController.popBackStack() }
                    )
                }

                // --- MAIN APP SCREENS ---
                composable(Screen.Dashboard.route) {
                    DashboardScreen(
                        dashboardViewModel = dashboardViewModel,
                        authViewModel = authViewModel,
                        onNavigateToExpenses = { navController.navigate(Screen.Expenses.route) },
                        onOpenReceiptScanner = { showReceiptScannerSheet = true },
                        onOpenVoiceQuickAdd = { showVoiceQuickAddDialog = true },
                        onOpenAddExpense = {
                            expenseToEdit = null
                            showAddExpenseSheet = true
                        },
                        onSelectExpense = { exp ->
                            expenseToEdit = exp
                            showAddExpenseSheet = true
                        }
                    )
                }

                composable(Screen.Expenses.route) {
                    ExpensesScreen(
                        viewModel = expenseViewModel,
                        onOpenAddExpense = {
                            expenseToEdit = null
                            showAddExpenseSheet = true
                        },
                        onOpenReceiptScanner = { showReceiptScannerSheet = true },
                        onOpenVoiceQuickAdd = { showVoiceQuickAddDialog = true },
                        onSelectExpense = { exp ->
                            expenseToEdit = exp
                            showAddExpenseSheet = true
                        }
                    )
                }

                composable(Screen.Budgets.route) {
                    BudgetScreen(viewModel = budgetViewModel)
                }

                composable(Screen.AIAdvisor.route) {
                    AIAdvisorChatScreen(aiViewModel = aiViewModel)
                }

                composable(Screen.Settings.route) {
                    SettingsScreen(
                        authViewModel = authViewModel,
                        tokenManager = tokenManager,
                        onNavigateToCategories = { navController.navigate(Screen.CategoryManager.route) },
                        onNavigateToBackup = { navController.navigate(Screen.BackupRestore.route) },
                        onLogout = {
                            navController.navigate(Screen.Login.route) {
                                popUpTo(0) { inclusive = true }
                            }
                        }
                    )
                }

                composable(Screen.CategoryManager.route) {
                    CategoryManagerScreen(
                        viewModel = categoryViewModel,
                        onNavigateBack = { navController.popBackStack() }
                    )
                }

                composable(Screen.BackupRestore.route) {
                    BackupRestoreScreen(
                        viewModel = backupViewModel,
                        onNavigateBack = {
                            navController.popBackStack()
                            dashboardViewModel.refresh()
                            expenseViewModel.loadData()
                            budgetViewModel.loadBudgetData()
                        }
                    )
                }
            }
        }
    }

    // Modal: Expense Add / Edit BottomSheet
    if (showAddExpenseSheet) {
        ExpenseBottomSheet(
            expenseToEdit = expenseToEdit,
            categories = expenseState.categories,
            isSaving = expenseState.isSaving,
            onSave = { title, amount, date, categoryId, notes, paymentMode ->
                if (expenseToEdit != null) {
                    expenseViewModel.updateExpense(
                        id = expenseToEdit!!.id,
                        title = title,
                        amount = amount,
                        date = date,
                        categoryId = categoryId,
                        notes = notes,
                        paymentMode = paymentMode
                    ) {
                        showAddExpenseSheet = false
                        dashboardViewModel.refresh()
                        budgetViewModel.loadBudgetData()
                    }
                } else {
                    expenseViewModel.createExpense(
                        title = title,
                        amount = amount,
                        date = date,
                        categoryId = categoryId,
                        notes = notes,
                        paymentMode = paymentMode
                    ) {
                        showAddExpenseSheet = false
                        dashboardViewModel.refresh()
                        budgetViewModel.loadBudgetData()
                    }
                }
            },
            onDismiss = { showAddExpenseSheet = false }
        )
    }

    // Modal: AI Receipt OCR Scanner Sheet
    if (showReceiptScannerSheet) {
        ReceiptScannerSheet(
            aiViewModel = aiViewModel,
            categories = expenseState.categories,
            onExpenseSaved = { title, amount, date, categoryId, paymentMode ->
                expenseViewModel.createExpense(
                    title = title,
                    amount = amount,
                    date = date,
                    categoryId = categoryId,
                    notes = "Scanned via Vision AI OCR",
                    paymentMode = paymentMode
                ) {
                    dashboardViewModel.refresh()
                    budgetViewModel.loadBudgetData()
                }
            },
            onDismiss = { showReceiptScannerSheet = false }
        )
    }

    // Modal: AI Voice Quick-Add Dialog
    if (showVoiceQuickAddDialog) {
        VoiceQuickAddDialog(
            aiViewModel = aiViewModel,
            onExpenseSaved = { title, amount, date, categoryName, notes, paymentMode ->
                val matchedCategory = expenseState.categories.find {
                    it.name.equals(categoryName, ignoreCase = true)
                } ?: expenseState.categories.firstOrNull()

                val catId = matchedCategory?.id ?: ""
                expenseViewModel.createExpense(
                    title = title,
                    amount = amount,
                    date = date,
                    categoryId = catId,
                    notes = notes ?: "Logged via AI Voice NLP",
                    paymentMode = paymentMode
                ) {
                    dashboardViewModel.refresh()
                    budgetViewModel.loadBudgetData()
                }
            },
            onDismiss = { showVoiceQuickAddDialog = false }
        )
    }
}
