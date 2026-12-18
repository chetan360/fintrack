package com.fintrack.app.ui.screens.budgets

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Savings
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.BudgetViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BudgetScreen(
    viewModel: BudgetViewModel
) {
    val uiState by viewModel.uiState.collectAsState()
    var showSetBudgetDialog by remember { mutableStateOf(false) }
    var selectedCategoryIdForBudget by remember { mutableStateOf<String?>(null) }
    var budgetAmountInput by remember { mutableStateOf("") }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp, vertical = 16.dp)
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Budget Goals",
                        color = TextPrimary,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Track remaining limits & prevent overspending",
                        color = TextSecondary,
                        fontSize = 13.sp
                    )
                }

                PrimaryGradientButton(
                    text = "Set Cap",
                    icon = Icons.Default.Add,
                    height = 40.dp,
                    onClick = {
                        selectedCategoryIdForBudget = null
                        budgetAmountInput = ""
                        showSetBudgetDialog = true
                    }
                )
            }

            Spacer(modifier = Modifier.height(18.dp))

            // Error banner if any
            if (uiState.errorMessage != null && !uiState.isLoading) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(RoseDanger.copy(alpha = 0.12f))
                        .border(1.dp, RoseDanger.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
                        .padding(12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = uiState.errorMessage ?: "",
                            color = RoseDanger,
                            fontSize = 12.sp,
                            modifier = Modifier.weight(1f)
                        )
                        IconButton(
                            onClick = { viewModel.loadBudgetData() },
                            modifier = Modifier.size(28.dp)
                        ) {
                            Icon(imageVector = Icons.Default.Refresh, contentDescription = "Retry", tint = EmeraldPrimary)
                        }
                    }
                }
                Spacer(modifier = Modifier.height(14.dp))
            }

            if (uiState.isLoading) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        CircularProgressIndicator(color = EmeraldPrimary, strokeWidth = 3.dp)
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(text = "Loading budget status...", color = TextSecondary, fontSize = 13.sp)
                    }
                }
            } else {
                val status = uiState.budgetStatus
                val hasBudget = status != null && status.totalBudget > 0

                LazyColumn(
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                    contentPadding = PaddingValues(bottom = 90.dp)
                ) {
                    // 1. Overall Monthly Budget Card
                    item {
                        if (hasBudget) {
                            HeroSpendCard(
                                totalSpent = status!!.totalSpent,
                                totalBudget = status.totalBudget
                            )
                        } else {
                            // Initial Set Budget Callout Card
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .glassCard(shape = RoundedCornerShape(22.dp))
                                    .padding(20.dp)
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(54.dp)
                                            .clip(CircleShape)
                                            .background(EmeraldGlowBg),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Savings,
                                            contentDescription = null,
                                            tint = EmeraldPrimary,
                                            modifier = Modifier.size(28.dp)
                                        )
                                    }

                                    Spacer(modifier = Modifier.height(12.dp))

                                    Text(
                                        text = "No Monthly Budget Set Yet",
                                        color = TextPrimary,
                                        fontSize = 17.sp,
                                        fontWeight = FontWeight.Bold
                                    )

                                    Text(
                                        text = "Set a monthly spending limit to prevent overspending and track live progress!",
                                        color = TextSecondary,
                                        fontSize = 13.sp,
                                        modifier = Modifier.padding(top = 4.dp, bottom = 16.dp),
                                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                                    )

                                    // Quick Amount Presets
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        listOf(15000.0, 25000.0, 50000.0).forEach { preset ->
                                            Box(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(10.dp))
                                                    .background(GlassSurfaceLight)
                                                    .border(1.dp, GlassBorderStroke, RoundedCornerShape(10.dp))
                                                    .clickable {
                                                        budgetAmountInput = String.format("%.0f", preset)
                                                        selectedCategoryIdForBudget = null
                                                        showSetBudgetDialog = true
                                                    }
                                                    .padding(vertical = 8.dp),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(
                                                    text = "₹${String.format("%,.0f", preset)}",
                                                    color = EmeraldLight,
                                                    fontSize = 12.sp,
                                                    fontWeight = FontWeight.SemiBold
                                                )
                                            }
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(14.dp))

                                    PrimaryGradientButton(
                                        text = "Set Overall Budget",
                                        icon = Icons.Default.Add,
                                        onClick = {
                                            selectedCategoryIdForBudget = null
                                            budgetAmountInput = ""
                                            showSetBudgetDialog = true
                                        },
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                        }
                    }

                    // 2. Category Allocations Header
                    item {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(top = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Category Budget Allocations",
                                color = TextPrimary,
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold
                            )

                            Text(
                                text = "+ Add Category Cap",
                                color = EmeraldPrimary,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.clickable {
                                    selectedCategoryIdForBudget = uiState.categories.firstOrNull()?.id
                                    budgetAmountInput = ""
                                    showSetBudgetDialog = true
                                }
                            )
                        }
                    }

                    // 3. Category Allocations List or Empty State
                    val categoriesWithBudgets = status?.categoryBreakdown ?: emptyList()

                    if (categoriesWithBudgets.isEmpty()) {
                        item {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .glassCard(shape = RoundedCornerShape(16.dp))
                                    .padding(20.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Text(
                                        text = "No category caps configured yet.",
                                        color = TextSecondary,
                                        fontSize = 13.sp
                                    )
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "Tap '+ Add Category Cap' to set limits for Food, Transport, Rent etc.",
                                        color = TextMuted,
                                        fontSize = 12.sp
                                    )
                                }
                            }
                        }
                    } else {
                        items(categoriesWithBudgets) { catBudget ->
                            val isOver = catBudget.isOverBudget
                            val catColor = parseHexColor(catBudget.color)
                            val shape = RoundedCornerShape(18.dp)

                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(shape)
                                    .background(Color(0xFF161F30))
                                    .border(1.dp, if (isOver) Color(0x80F43F5E) else GlassBorderStroke, shape)
                                    .clickable {
                                        selectedCategoryIdForBudget = catBudget.categoryId
                                        budgetAmountInput = String.format("%.0f", catBudget.budgetAmount)
                                        showSetBudgetDialog = true
                                    }
                                    .padding(16.dp)
                            ) {
                                Column {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Row(verticalAlignment = Alignment.CenterVertically) {
                                            Box(
                                                modifier = Modifier
                                                    .size(10.dp)
                                                    .clip(CircleShape)
                                                    .background(catColor)
                                            )
                                            Spacer(modifier = Modifier.width(8.dp))
                                            Text(
                                                text = catBudget.categoryName ?: "Category",
                                                color = TextPrimary,
                                                fontSize = 15.sp,
                                                fontWeight = FontWeight.SemiBold
                                            )
                                        }

                                        if (isOver) {
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(Color(0x33F43F5E))
                                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                                            ) {
                                                Text(
                                                    text = "Exceeded",
                                                    color = RoseDanger,
                                                    fontSize = 11.sp,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                        } else {
                                            Text(
                                                text = "${catBudget.percentageUsed.toInt()}% used",
                                                color = TextSecondary,
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Medium
                                            )
                                        }
                                    }

                                    Spacer(modifier = Modifier.height(10.dp))

                                    LinearProgressIndicator(
                                        progress = { (catBudget.percentageUsed / 100f).toFloat().coerceIn(0f, 1f) },
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(6.dp)
                                            .clip(CircleShape),
                                        color = if (isOver) RoseDanger else catColor,
                                        trackColor = Color(0xFF334155)
                                    )

                                    Spacer(modifier = Modifier.height(10.dp))

                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(
                                            text = "Spent: ₹${String.format("%,.0f", catBudget.spentAmount)}",
                                            color = TextMuted,
                                            fontSize = 12.sp
                                        )
                                        Text(
                                            text = "Limit: ₹${String.format("%,.0f", catBudget.budgetAmount)}",
                                            color = TextPrimary,
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // Set Budget Goal Dialog
    if (showSetBudgetDialog) {
        BasicAlertDialog(onDismissRequest = { showSetBudgetDialog = false }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, shape)
                    .padding(24.dp)
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = if (selectedCategoryIdForBudget == null) "Set Overall Budget" else "Set Category Budget",
                            color = TextPrimary,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                        IconButton(onClick = { showSetBudgetDialog = false }, modifier = Modifier.size(28.dp)) {
                            Icon(imageVector = Icons.Default.Close, contentDescription = "Close", tint = TextMuted)
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Category Selector if setting category budget
                    if (selectedCategoryIdForBudget != null && uiState.categories.isNotEmpty()) {
                        Text(text = "Category:", color = TextMuted, fontSize = 12.sp)
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(bottom = 12.dp),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            uiState.categories.take(4).forEach { cat ->
                                val isSelected = selectedCategoryIdForBudget == cat.id
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(if (isSelected) EmeraldGlowBg else GlassSurfaceLight)
                                        .border(1.dp, if (isSelected) EmeraldPrimary else GlassBorderStroke, RoundedCornerShape(8.dp))
                                        .clickable { selectedCategoryIdForBudget = cat.id }
                                        .padding(horizontal = 8.dp, vertical = 6.dp)
                                ) {
                                    Text(
                                        text = cat.name,
                                        color = if (isSelected) EmeraldLight else TextSecondary,
                                        fontSize = 12.sp,
                                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                                    )
                                }
                            }
                        }
                    }

                    CustomTextField(
                        value = budgetAmountInput,
                        onValueChange = { budgetAmountInput = it },
                        label = "Monthly Budget Amount (₹)",
                        placeholder = "e.g. 25000",
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    PrimaryGradientButton(
                        text = "Save Budget Goal",
                        isLoading = uiState.isSaving,
                        onClick = {
                            val amt = budgetAmountInput.toDoubleOrNull()
                            if (amt != null && amt > 0) {
                                if (selectedCategoryIdForBudget == null) {
                                    viewModel.setOverallBudget(amt) {
                                        showSetBudgetDialog = false
                                    }
                                } else {
                                    viewModel.setCategoryBudget(selectedCategoryIdForBudget!!, amt) {
                                        showSetBudgetDialog = false
                                    }
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}
