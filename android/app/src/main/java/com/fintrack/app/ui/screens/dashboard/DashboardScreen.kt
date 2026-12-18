package com.fintrack.app.ui.screens.dashboard

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.data.models.ExpenseResponse
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel
import com.fintrack.app.ui.viewmodels.DashboardViewModel
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun DashboardScreen(
    dashboardViewModel: DashboardViewModel,
    authViewModel: AuthViewModel,
    onNavigateToExpenses: () -> Unit,
    onOpenReceiptScanner: () -> Unit,
    onOpenVoiceQuickAdd: () -> Unit,
    onOpenAddExpense: () -> Unit,
    onSelectExpense: (ExpenseResponse) -> Unit
) {
    val uiState by dashboardViewModel.uiState.collectAsState()
    val authState by authViewModel.uiState.collectAsState()

    val userName = authState.currentUser?.fullName?.split(" ")?.firstOrNull() ?: "there"
    val dateDisplay = remember { SimpleDateFormat("MMMM yyyy", Locale.getDefault()).format(Date()) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 20.dp)
        ) {
            // Header: Greeting & Quick AI Trigger
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Hello, $userName 👋",
                        color = TextPrimary,
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = dateDisplay,
                        color = TextSecondary,
                        fontSize = 13.sp
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    // Voice AI Quick-Add Icon Button
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF1E293B))
                            .clickable { onOpenVoiceQuickAdd() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Mic,
                            contentDescription = "Voice Log",
                            tint = CyanAccent,
                            modifier = Modifier.size(20.dp)
                        )
                    }

                    // Camera OCR Scanner Icon Button
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF1E293B))
                            .clickable { onOpenReceiptScanner() },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.CameraAlt,
                            contentDescription = "Scan Receipt",
                            tint = EmeraldLight,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // 1. Hero Monthly Spend Card
            HeroSpendCard(
                totalSpent = uiState.summary.totalSpent,
                totalBudget = uiState.summary.totalBudget
            )

            Spacer(modifier = Modifier.height(18.dp))

            // 2. Interactive Finny Mascot
            FinnyMascot(
                totalSpent = uiState.summary.totalSpent,
                totalBudget = uiState.summary.totalBudget
            )

            Spacer(modifier = Modifier.height(18.dp))

            // 3. AI Predictive Forecast Card
            if (uiState.forecast != null) {
                AIForecastCard(forecast = uiState.forecast)
                Spacer(modifier = Modifier.height(18.dp))
            }

            // 4. Quick Action Row
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                SecondaryGlassButton(
                    text = "Scan Bill",
                    icon = Icons.Default.DocumentScanner,
                    onClick = onOpenReceiptScanner,
                    modifier = Modifier.weight(1f)
                )
                SecondaryGlassButton(
                    text = "Voice Add",
                    icon = Icons.Default.GraphicEq,
                    onClick = onOpenVoiceQuickAdd,
                    modifier = Modifier.weight(1f)
                )
                PrimaryGradientButton(
                    text = "Add",
                    icon = Icons.Default.Add,
                    onClick = onOpenAddExpense,
                    modifier = Modifier.weight(1f),
                    height = 50.dp
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            // 5. Category Donut Chart
            CategoryDonutChart(
                items = uiState.summary.categoriesBreakdown,
                totalSpent = uiState.summary.totalSpent
            )

            Spacer(modifier = Modifier.height(20.dp))

            // 6. Spending Trend Line Chart
            SpendingTrendChart(trendData = uiState.summary.spendingTrend)

            Spacer(modifier = Modifier.height(20.dp))

            // 7. Recent Transactions List
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Recent Transactions",
                    color = TextPrimary,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.Bold
                )

                Text(
                    text = "See All",
                    color = EmeraldLight,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.clickable { onNavigateToExpenses() }
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            if (uiState.summary.recentExpenses.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 24.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "No expenses recorded yet. Tap '+' to add one!",
                        color = TextMuted,
                        fontSize = 14.sp
                    )
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    uiState.summary.recentExpenses.take(5).forEach { expense ->
                        TransactionRowItem(
                            expense = expense,
                            onClick = { onSelectExpense(expense) }
                        )
                    }
                }
            }

            // Bottom padding for floating navigation bar
            Spacer(modifier = Modifier.height(90.dp))
        }
    }
}
