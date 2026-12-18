package com.fintrack.app.ui.screens.expenses

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil.compose.AsyncImage
import com.fintrack.app.data.models.CategoryResponse
import com.fintrack.app.data.models.ReceiptScanResponse
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AIViewModel
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.*

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ReceiptScannerSheet(
    aiViewModel: AIViewModel,
    categories: List<CategoryResponse>,
    onExpenseSaved: (title: String, amount: Double, date: String, categoryId: String, paymentMode: String) -> Unit,
    onDismiss: () -> Unit
) {
    val aiState by aiViewModel.uiState.collectAsState()
    val context = LocalContext.current

    var selectedImageUri by remember { mutableStateOf<Uri?>(null) }
    var scanResult by remember { mutableStateOf<ReceiptScanResponse?>(null) }

    // Pre-filled editable fields
    var title by remember { mutableStateOf("") }
    var amountText by remember { mutableStateOf("") }
    var date by remember { mutableStateOf(SimpleDateFormat("yyyy-MM-dd", Locale.getDefault()).format(Date())) }
    var selectedCategoryId by remember { mutableStateOf(categories.firstOrNull()?.id ?: "") }
    var paymentMode by remember { mutableStateOf("upi") }

    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri != null) {
            selectedImageUri = uri
            val tempFile = File(context.cacheDir, "temp_scan_receipt_${System.currentTimeMillis()}.jpg")
            context.contentResolver.openInputStream(uri)?.use { input ->
                FileOutputStream(tempFile).use { output ->
                    input.copyTo(output)
                }
            }
            aiViewModel.scanReceiptImage(tempFile) { res ->
                scanResult = res
                title = res.title ?: "Scanned Receipt"
                amountText = res.amount?.let { String.format("%.2f", it) } ?: ""
                res.date?.let { date = it }
                res.paymentMode?.let { paymentMode = it }

                // Match category
                res.categoryName?.let { catName ->
                    val matched = categories.find { it.name.equals(catName, ignoreCase = true) }
                    if (matched != null) selectedCategoryId = matched.id
                }
            }
        }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false)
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
                    .verticalScroll(rememberScrollState()),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.DocumentScanner,
                        contentDescription = null,
                        tint = EmeraldLight,
                        modifier = Modifier.size(22.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "AI Receipt & Bill Scanner",
                        color = TextPrimary,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                IconButton(onClick = onDismiss, modifier = Modifier.size(32.dp)) {
                    Icon(imageVector = Icons.Default.Close, contentDescription = "Close", tint = TextMuted)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            if (selectedImageUri == null) {
                // Upload / Camera Placeholder Card
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(180.dp)
                        .clip(RoundedCornerShape(20.dp))
                        .background(Color(0xFF161F30))
                        .border(1.5.dp, GlassBorderEmerald, RoundedCornerShape(20.dp))
                        .clickable { photoPickerLauncher.launch("image/*") },
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Box(
                            modifier = Modifier
                                .size(54.dp)
                                .clip(CircleShape)
                                .background(Color(0x3310B981)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.AddPhotoAlternate,
                                contentDescription = "Upload",
                                tint = EmeraldPrimary,
                                modifier = Modifier.size(28.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(12.dp))
                        Text(
                            text = "Tap to Pick Bill or UPI Screenshot",
                            color = TextPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.SemiBold
                        )
                        Text(
                            text = "Supports Paper Bills, Invoices & UPI payment screens",
                            color = TextSecondary,
                            fontSize = 12.sp,
                            modifier = Modifier.padding(top = 4.dp)
                        )
                    }
                }
            } else {
                // Image Preview & Scanning State
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(140.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFF1E293B)),
                    contentAlignment = Alignment.Center
                ) {
                    AsyncImage(
                        model = selectedImageUri,
                        contentDescription = "Selected Receipt",
                        modifier = Modifier.fillMaxSize()
                    )

                    if (aiState.isScanning) {
                        Box(
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color(0xB3000000)),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                CircularProgressIndicator(color = EmeraldPrimary)
                                Spacer(modifier = Modifier.height(10.dp))
                                Text(
                                    text = "AI is scanning merchant, amount & category...",
                                    color = Color.White,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }
                    }
                }
            }

            if (scanResult != null) {
                Spacer(modifier = Modifier.height(16.dp))

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x2610B981))
                        .border(1.dp, GlassBorderEmerald, RoundedCornerShape(16.dp))
                        .padding(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.CheckCircle,
                            contentDescription = null,
                            tint = EmeraldLight,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "AI Extracted with ${(scanResult?.confidence?.times(100))?.toInt() ?: 95}% confidence. Please verify details below:",
                            color = TextPrimary,
                            fontSize = 12.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                CustomTextField(
                    value = amountText,
                    onValueChange = { amountText = it },
                    label = "Total Amount (₹)",
                    placeholder = "0.00"
                )

                Spacer(modifier = Modifier.height(12.dp))

                CustomTextField(
                    value = title,
                    onValueChange = { title = it },
                    label = "Merchant / Description",
                    placeholder = "Merchant Name"
                )

                Spacer(modifier = Modifier.height(12.dp))

                CustomTextField(
                    value = date,
                    onValueChange = { date = it },
                    label = "Date (YYYY-MM-DD)",
                    placeholder = "YYYY-MM-DD"
                )

                Spacer(modifier = Modifier.height(20.dp))

                PrimaryGradientButton(
                    text = "Confirm & Save Expense",
                    onClick = {
                        val amt = amountText.toDoubleOrNull() ?: 0.0
                        if (amt > 0 && title.isNotBlank()) {
                            onExpenseSaved(title, amt, date, selectedCategoryId, paymentMode)
                            onDismiss()
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}
}
