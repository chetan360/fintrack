package com.fintrack.app.ui.screens.expenses

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddCircleOutline
import androidx.compose.material.icons.filled.CalendarToday
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Edit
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
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.fintrack.app.data.models.CategoryResponse
import com.fintrack.app.data.models.ExpenseResponse
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun ExpenseBottomSheet(
    expenseToEdit: ExpenseResponse? = null,
    categories: List<CategoryResponse>,
    isSaving: Boolean,
    onSave: (title: String, amount: Double, date: String, categoryId: String, notes: String?, paymentMode: String) -> Unit,
    onDismiss: () -> Unit
) {
    val today = remember { SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date()) }

    var title by remember { mutableStateOf(expenseToEdit?.title ?: "") }
    var amountText by remember { mutableStateOf(expenseToEdit?.amount?.let { String.format("%.2f", it) } ?: "") }
    var selectedCategoryId by remember {
        mutableStateOf(expenseToEdit?.categoryId ?: categories.firstOrNull()?.id ?: "")
    }
    var date by remember { mutableStateOf(expenseToEdit?.date ?: today) }
    var notes by remember { mutableStateOf(expenseToEdit?.notes ?: "") }
    var paymentMode by remember { mutableStateOf(expenseToEdit?.paymentMode ?: "upi") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    val paymentOptions = listOf("upi" to "UPI", "card" to "Card", "cash" to "Cash", "bank_transfer" to "Bank")

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        val shape = RoundedCornerShape(24.dp)
        Box(
            modifier = Modifier
                .fillMaxWidth(0.94f)
                .wrapContentHeight()
                .heightIn(max = 680.dp)
                .clip(shape)
                .background(Color(0xFF111827))
                .border(1.dp, GlassBorderEmerald, shape)
                .padding(20.dp)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState())
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(EmeraldGlowBg),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (expenseToEdit != null) Icons.Default.Edit else Icons.Default.AddCircleOutline,
                                contentDescription = null,
                                tint = EmeraldPrimary,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Spacer(modifier = Modifier.width(10.dp))
                        Text(
                            text = if (expenseToEdit != null) "Edit Expense" else "Add New Expense",
                            color = TextPrimary,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier.size(32.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = "Close",
                            tint = TextMuted
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Amount Input Card
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(Color(0xFF161F30))
                        .border(1.dp, GlassBorderEmerald, RoundedCornerShape(18.dp))
                        .padding(horizontal = 16.dp, vertical = 12.dp)
                ) {
                    Column {
                        Text(
                            text = "Amount (₹)",
                            color = TextSecondary,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = "₹",
                                color = EmeraldPrimary,
                                fontSize = 28.sp,
                                fontWeight = FontWeight.Bold
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            CustomTextField(
                                value = amountText,
                                onValueChange = { amountText = it; errorMessage = null },
                                label = "",
                                placeholder = "0.00",
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Title Input
                CustomTextField(
                    value = title,
                    onValueChange = { title = it; errorMessage = null },
                    label = "Expense Title / Store",
                    placeholder = "e.g. Swiggy Food, Metro Pass, D-Mart",
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Category Selector
                Text(
                    text = "Select Category",
                    color = TextSecondary,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.padding(bottom = 6.dp)
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    categories.forEach { category ->
                        val isSelected = selectedCategoryId == category.id
                        val catColor = parseHexColor(category.color)
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (isSelected) catColor else Color(0xFF1E293B))
                                .border(1.dp, if (isSelected) catColor else GlassBorderStroke, RoundedCornerShape(14.dp))
                                .clickable { selectedCategoryId = category.id }
                                .padding(horizontal = 14.dp, vertical = 8.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Box(
                                    modifier = Modifier
                                        .size(8.dp)
                                        .clip(CircleShape)
                                        .background(if (isSelected) Color.White else catColor)
                                        .border(0.5.dp, Color.White.copy(alpha = 0.5f), CircleShape)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = category.name,
                                    color = if (isSelected) Color.White else TextSecondary,
                                    fontSize = 13.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Payment Mode Selector
                Text(
                    text = "Payment Mode",
                    color = TextSecondary,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.padding(bottom = 6.dp)
                )

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    paymentOptions.forEach { (modeKey, modeLabel) ->
                        val isSelected = paymentMode.lowercase() == modeKey
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) EmeraldDark else Color(0xFF1E293B))
                                .border(1.dp, if (isSelected) EmeraldPrimary else GlassBorderStroke, RoundedCornerShape(12.dp))
                                .clickable { paymentMode = modeKey }
                                .padding(vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = modeLabel,
                                color = if (isSelected) Color.White else TextSecondary,
                                fontSize = 13.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Date Input
                CustomTextField(
                    value = date,
                    onValueChange = { date = it },
                    label = "Date (YYYY-MM-DD)",
                    placeholder = "YYYY-MM-DD",
                    leadingIcon = Icons.Default.CalendarToday
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Notes Input
                CustomTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = "Notes (Optional)",
                    placeholder = "Add tags or details...",
                    singleLine = false,
                    maxLines = 2
                )

                if (errorMessage != null) {
                    Spacer(modifier = Modifier.height(10.dp))
                    Text(
                        text = errorMessage ?: "",
                        color = RoseDanger,
                        fontSize = 12.sp
                    )
                }

                Spacer(modifier = Modifier.height(20.dp))

                PrimaryGradientButton(
                    text = if (expenseToEdit != null) "Update Expense" else "Save Expense",
                    isLoading = isSaving,
                    onClick = {
                        val amt = amountText.toDoubleOrNull()
                        if (amt == null || amt <= 0) {
                            errorMessage = "Please enter a valid positive amount"
                            return@PrimaryGradientButton
                        }
                        if (title.isBlank()) {
                            errorMessage = "Title is required"
                            return@PrimaryGradientButton
                        }
                        if (selectedCategoryId.isBlank()) {
                            errorMessage = "Please select a category"
                            return@PrimaryGradientButton
                        }
                        onSave(title, amt, date, selectedCategoryId, notes.ifBlank { null }, paymentMode)
                    },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}
