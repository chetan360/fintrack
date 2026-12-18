package com.fintrack.app.data.models

import com.google.gson.annotations.SerializedName

// --- UNIVERSAL API RESPONSE ENVELOPE ---
data class ApiResponse<T>(
    val success: Boolean = true,
    val data: T? = null,
    val message: String? = null,
    val detail: String? = null,
    val error: ApiErrorDetail? = null
)

data class ApiErrorDetail(
    val code: String? = null,
    val message: String? = null,
    val field: String? = null
)

// --- AUTH MODELS ---
data class LoginRequest(
    val email: String,
    val password: String
)

data class RegisterRequest(
    @SerializedName("full_name") val fullName: String?,
    val email: String,
    val password: String,
    @SerializedName("otp_code") val otpCode: String? = null
)

data class GoogleAuthRequest(
    val credential: String? = null,
    @SerializedName("id_token") val idToken: String? = null
)

data class TokenResponse(
    @SerializedName("access_token") val accessToken: String,
    @SerializedName("token_type") val tokenType: String = "bearer",
    @SerializedName("expires_in") val expiresIn: Int? = 1800,
    @SerializedName("refresh_token") val refreshToken: String? = null,
    val user: UserResponse? = null
)

data class UserResponse(
    val id: String,
    val email: String,
    @SerializedName("full_name") val fullName: String? = null,
    @SerializedName("is_active") val isActive: Boolean = true,
    @SerializedName("is_verified") val isVerified: Boolean = false,
    @SerializedName("created_at") val createdAt: String? = null
)

data class ForgotPasswordRequest(
    val email: String
)

data class ResetPasswordRequest(
    val email: String,
    val token: String,
    @SerializedName("new_password") val newPassword: String
)

data class MessageResponse(
    val message: String? = null,
    val detail: String? = null
)

// --- CATEGORY MODELS ---
data class CategoryResponse(
    val id: String,
    val name: String,
    val icon: String? = "Tag",
    val color: String? = "#10B981",
    @SerializedName("is_default") val isDefault: Boolean = false,
    @SerializedName("expense_count") val expenseCount: Int = 0,
    @SerializedName("created_at") val createdAt: String? = null
)

data class CategoryCreateRequest(
    val name: String
)

// --- EXPENSE MODELS ---
data class ExpenseResponse(
    val id: String,
    val title: String,
    val amount: Double,
    @SerializedName("expense_date") val date: String,
    @SerializedName("category_id") val categoryId: String,
    @SerializedName("category_name") val categoryName: String? = null,
    val category: CategoryResponse? = null,
    val notes: String? = null,
    @SerializedName("payment_mode") val paymentMode: String? = "cash",
    @SerializedName("created_at") val createdAt: String? = null
)

data class ExpenseCreateRequest(
    val title: String,
    val amount: Double,
    @SerializedName("expense_date") val date: String,
    @SerializedName("category_id") val categoryId: String,
    val notes: String? = null,
    @SerializedName("payment_mode") val paymentMode: String? = "cash"
)

data class ExpenseUpdateRequest(
    val title: String? = null,
    val amount: Double? = null,
    @SerializedName("expense_date") val date: String? = null,
    @SerializedName("category_id") val categoryId: String? = null,
    val notes: String? = null,
    @SerializedName("payment_mode") val paymentMode: String? = null
)

// --- BUDGET MODELS ---
data class BudgetResponse(
    val id: String,
    @SerializedName("category_id") val categoryId: String? = null,
    @SerializedName("category_name") val categoryName: String? = null,
    @SerializedName("period_month") val month: String, // "YYYY-MM-01"
    @SerializedName("limit_amount") val amount: Double
)

data class BudgetCreateRequest(
    @SerializedName("limit_amount") val amount: Double,
    @SerializedName("category_id") val categoryId: String? = null,
    @SerializedName("period_month") val month: String // "YYYY-MM-01"
)

data class CategoryBudgetStatus(
    @SerializedName("category_id") val categoryId: String? = null,
    @SerializedName("category_name") val categoryName: String? = null,
    @SerializedName("limit_amount") val budgetAmount: Double = 0.0,
    @SerializedName("spent_amount") val spentAmount: Double = 0.0,
    @SerializedName("remaining_amount") val remainingAmount: Double = 0.0,
    @SerializedName("percentage_used") val percentageUsed: Double = 0.0,
    val status: String = "on_track",
    val color: String? = "#10B981"
) {
    val isOverBudget: Boolean
        get() = status == "over_budget" || spentAmount > budgetAmount
}

data class BudgetStatusResponse(
    val overall: CategoryBudgetStatus? = null,
    val categories: List<CategoryBudgetStatus> = emptyList()
) {
    val totalBudget: Double
        get() = overall?.budgetAmount ?: categories.sumOf { it.budgetAmount }
    val totalSpent: Double
        get() = overall?.spentAmount ?: categories.sumOf { it.spentAmount }
    val remainingBudget: Double
        get() = overall?.remainingAmount ?: (totalBudget - totalSpent).coerceAtLeast(0.0)
    val percentageUsed: Double
        get() = overall?.percentageUsed ?: if (totalBudget > 0) (totalSpent / totalBudget * 100) else 0.0
    val isOverBudget: Boolean
        get() = overall?.isOverBudget ?: (totalSpent > totalBudget && totalBudget > 0)
    val categoryBreakdown: List<CategoryBudgetStatus>
        get() = categories
}

// --- DASHBOARD MODELS ---
data class CategorySpendRank(
    @SerializedName("category_id") val categoryId: String,
    @SerializedName("category_name") val categoryName: String,
    @SerializedName("total_amount") val amount: Double,
    val percentage: Double = 0.0
)

data class TimeSeriesChartItem(
    val label: String? = null,
    @SerializedName("date_start") val date: String? = null,
    val amount: Double = 0.0
)

data class SpendingTrendItem(
    val date: String,
    val amount: Double
)

data class CategorySpendingItem(
    val categoryId: String,
    val categoryName: String,
    val amount: Double,
    val percentage: Double = 0.0,
    val color: String? = "#10B981"
)

data class DashboardSummaryResponse(
    @SerializedName("total_spent_overall") val totalSpentOverall: Double = 0.0,
    @SerializedName("total_spent_current_month") val totalSpent: Double = 0.0,
    @SerializedName("recent_expenses") val recentExpenses: List<ExpenseResponse> = emptyList(),
    @SerializedName("top_categories") val topCategories: List<CategorySpendRank> = emptyList(),
    @SerializedName("overall_budget_status") val overallBudgetStatus: CategoryBudgetStatus? = null,
    @SerializedName("average_daily_spend") val dailyAverage: Double = 0.0
) {
    val totalBudget: Double
        get() = overallBudgetStatus?.budgetAmount ?: 0.0
    val remainingBudget: Double
        get() = overallBudgetStatus?.remainingAmount ?: (totalBudget - totalSpent).coerceAtLeast(0.0)
    val categoriesBreakdown: List<CategorySpendingItem>
        get() = topCategories.map {
            CategorySpendingItem(
                categoryId = it.categoryId,
                categoryName = it.categoryName,
                amount = it.amount,
                percentage = it.percentage,
                color = "#10B981"
            )
        }
    val spendingTrend: List<SpendingTrendItem>
        get() = emptyList()
}

// --- AI MODELS ---
data class ReceiptScanResponse(
    val title: String? = null,
    val amount: Double? = null,
    @SerializedName("expense_date") val date: String? = null,
    @SerializedName("payment_mode") val paymentMode: String? = "upi",
    @SerializedName("suggested_category_name") val categoryName: String? = null,
    @SerializedName("suggested_category_id") val categoryId: String? = null,
    val notes: String? = null,
    val confidence: Double? = 0.95
)

data class ExpenseParseResponse(
    val title: String,
    val amount: Double,
    @SerializedName("expense_date") val date: String,
    @SerializedName("suggested_category_name") val categoryName: String = "General",
    @SerializedName("suggested_category_id") val categoryId: String? = null,
    @SerializedName("payment_mode") val paymentMode: String = "cash",
    val notes: String? = null
)

data class AIChatMessage(
    val role: String,
    val content: String,
    val timestamp: Long = System.currentTimeMillis()
)

data class AIChatRequest(
    val message: String,
    val history: List<Map<String, String>> = emptyList()
)

data class AIChatResponse(
    val reply: String,
    @SerializedName("suggested_actions") val suggestions: List<String> = emptyList()
)

data class CategoryRiskItem(
    @SerializedName("category_name") val categoryName: String,
    @SerializedName("current_spent") val currentSpent: Double,
    @SerializedName("projected_spent") val projectedSpent: Double,
    @SerializedName("budget_limit") val budgetLimit: Double,
    val status: String
)

data class AnomalyItem(
    val title: String,
    val amount: Double,
    val date: String,
    val reason: String
)

data class AIForecastResponse(
    @SerializedName("month_end_projection") val monthEndProjection: Double = 0.0,
    @SerializedName("current_velocity_per_day") val currentVelocityPerDay: Double = 0.0,
    @SerializedName("safe_daily_allowance") val safeDailyAllowance: Double = 0.0,
    @SerializedName("budget_status") val budgetStatus: String = "on_track",
    @SerializedName("category_risks") val categoryRisks: List<CategoryRiskItem> = emptyList(),
    val anomalies: List<AnomalyItem> = emptyList(),
    @SerializedName("ai_insights") val aiInsights: List<String> = emptyList()
)

// --- BACKUP & RESTORE PAYLOAD ---
data class BackupDataPayload(
    @SerializedName("app_name") val appName: String = "FinTrack",
    @SerializedName("version") val version: String = "1.0",
    @SerializedName("backup_timestamp") val backupTimestamp: String,
    @SerializedName("user_id") val userId: String?,
    @SerializedName("user_email") val userEmail: String?,
    val categories: List<CategoryResponse> = emptyList(),
    val budgets: List<BudgetResponse> = emptyList(),
    val expenses: List<ExpenseResponse> = emptyList()
)
