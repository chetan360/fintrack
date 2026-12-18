package com.fintrack.app.ui.navigation

sealed class Screen(val route: String) {
    object Splash : Screen("splash")
    object Login : Screen("login")
    object Register : Screen("register")
    object ForgotPassword : Screen("forgot_password")
    object VerifyEmail : Screen("verify_email")

    object Dashboard : Screen("dashboard")
    object Expenses : Screen("expenses")
    object Budgets : Screen("budgets")
    object AIAdvisor : Screen("ai_advisor")
    object Settings : Screen("settings")
    object CategoryManager : Screen("category_manager")
    object BackupRestore : Screen("backup_restore")
}
