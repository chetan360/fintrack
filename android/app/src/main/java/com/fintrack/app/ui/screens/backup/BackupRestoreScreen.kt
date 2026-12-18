package com.fintrack.app.ui.screens.backup

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.core.content.FileProvider
import com.fintrack.app.data.crypto.BackupEncryptor
import com.fintrack.app.data.repository.BackupRepository
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.BackupViewModel
import java.io.File

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BackupRestoreScreen(
    viewModel: BackupViewModel,
    onNavigateBack: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current

    var backupPassword by remember { mutableStateOf("") }
    var restorePassword by remember { mutableStateOf("") }
    var showCreatePasswordDialog by remember { mutableStateOf(false) }
    var showRestorePasswordDialog by remember { mutableStateOf(false) }
    var pendingRestoreBytes by remember { mutableStateOf<ByteArray?>(null) }
    var showSuccessDialog by remember { mutableStateOf(false) }
    var restoreSummaryData by remember { mutableStateOf<BackupRepository.RestoreSummary?>(null) }

    // File Picker Launcher using OpenDocument contract
    val restoreFileLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.OpenDocument()
    ) { uri: Uri? ->
        if (uri != null) {
            try {
                val inputStream = context.contentResolver.openInputStream(uri)
                val bytes = inputStream?.readBytes()
                if (bytes != null && bytes.isNotEmpty()) {
                    pendingRestoreBytes = bytes
                    // Attempt quick decryption with default master key
                    try {
                        BackupEncryptor.decrypt(bytes, null)
                        // Default password succeeded! Directly restore:
                        viewModel.restoreBackup(bytes, null) { summary ->
                            restoreSummaryData = summary
                            showSuccessDialog = true
                        }
                    } catch (e: Exception) {
                        // Custom password required or BadTag:
                        showRestorePasswordDialog = true
                    }
                }
            } catch (e: Exception) {
                // Ignore or handled by ViewModel
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground()
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 20.dp, vertical = 16.dp)
                .verticalScroll(rememberScrollState())
        ) {
            // Header
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(onClick = onNavigateBack, modifier = Modifier.size(36.dp)) {
                    Icon(imageVector = Icons.Default.ArrowBack, contentDescription = "Back", tint = TextPrimary)
                }
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                    Text(
                        text = "Encrypted Backup & Restore",
                        color = TextPrimary,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Zero-knowledge AES-256-GCM file encryption",
                        color = EmeraldLight,
                        fontSize = 12.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(20.dp))

            // Info Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, RoundedCornerShape(20.dp))
                    .padding(18.dp)
            ) {
                Row(verticalAlignment = Alignment.Top) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0x3310B981)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Security,
                            contentDescription = null,
                            tint = EmeraldPrimary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text(
                            text = "Military-Grade Security (.enc)",
                            color = TextPrimary,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(
                            text = "Your financial data (categories, budgets & expenses) is encrypted into a standalone .enc file. You can safely save it to Google Drive, WhatsApp, or your Computer and restore it anytime on any phone!",
                            color = TextSecondary,
                            fontSize = 12.sp,
                            lineHeight = 18.sp
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // 1. CREATE BACKUP SECTION
            Text(
                text = "1. Export & Backup",
                color = TextPrimary,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.height(10.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .glassCard(shape = RoundedCornerShape(20.dp))
                    .padding(18.dp)
            ) {
                Column {
                    Text(
                        text = "Create Encrypted Backup File",
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "Generates expense_backup_YYYY_MM_DD.enc and opens Share Sheet for Google Drive, WhatsApp, or File Manager.",
                        color = TextSecondary,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    PrimaryGradientButton(
                        text = "Create & Share Backup (.enc)",
                        icon = Icons.Default.Share,
                        isLoading = uiState.isBackingUp,
                        onClick = { showCreatePasswordDialog = true },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            // 2. RESTORE BACKUP SECTION
            Text(
                text = "2. Import & Restore",
                color = TextPrimary,
                fontSize = 16.sp,
                fontWeight = FontWeight.Bold
            )
            Spacer(modifier = Modifier.height(10.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .glassCard(shape = RoundedCornerShape(20.dp))
                    .padding(18.dp)
            ) {
                Column {
                    Text(
                        text = "Restore from .enc Backup File",
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "Pick an .enc backup file from storage/Google Drive to restore your expenses after phone reset or fresh app install.",
                        color = TextSecondary,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    SecondaryGlassButton(
                        text = "Select Backup File to Restore",
                        icon = Icons.Default.FileUpload,
                        isLoading = uiState.isRestoring,
                        onClick = {
                            restoreFileLauncher.launch(arrayOf("*/*", "application/octet-stream"))
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }

            if (uiState.errorMessage != null) {
                Spacer(modifier = Modifier.height(16.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0x33F43F5E))
                        .padding(12.dp)
                ) {
                    Text(
                        text = "⚠️ ${uiState.errorMessage}",
                        color = RoseDanger,
                        fontSize = 13.sp
                    )
                }
            }

            Spacer(modifier = Modifier.height(80.dp))
        }
    }

    // Create Backup Password Dialog
    if (showCreatePasswordDialog) {
        BasicAlertDialog(onDismissRequest = { showCreatePasswordDialog = false }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, shape)
                    .padding(24.dp)
            ) {
                Column {
                    Text(
                        text = "Set Backup Password",
                        color = TextPrimary,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Optional: Set a custom password to encrypt your backup file (Leave blank to use universal master key).",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    CustomTextField(
                        value = backupPassword,
                        onValueChange = { backupPassword = it },
                        label = "Encryption Password (Optional)",
                        placeholder = "Enter custom password",
                        isPassword = true
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    PrimaryGradientButton(
                        text = "Generate & Share File",
                        onClick = {
                            showCreatePasswordDialog = false
                            viewModel.createBackup(context, backupPassword.ifBlank { null }) { file ->
                                val uri = FileProvider.getUriForFile(
                                    context,
                                    "${context.packageName}.fileprovider",
                                    file
                                )
                                val shareIntent = Intent(Intent.ACTION_SEND).apply {
                                    type = "application/octet-stream"
                                    putExtra(Intent.EXTRA_STREAM, uri)
                                    putExtra(Intent.EXTRA_SUBJECT, "FinTrack Encrypted Backup")
                                    putExtra(Intent.EXTRA_TEXT, "FinTrack encrypted backup file: ${file.name}")
                                    addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                }
                                context.startActivity(Intent.createChooser(shareIntent, "Save or Share Backup File"))
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }

    // Restore Password Dialog
    if (showRestorePasswordDialog && pendingRestoreBytes != null) {
        BasicAlertDialog(onDismissRequest = { showRestorePasswordDialog = false }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, shape)
                    .padding(24.dp)
            ) {
                Column {
                    Text(
                        text = "Decrypt Backup File",
                        color = TextPrimary,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "Enter the password you used when creating this backup file (leave blank if none was set).",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        modifier = Modifier.padding(top = 4.dp)
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    CustomTextField(
                        value = restorePassword,
                        onValueChange = { restorePassword = it },
                        label = "Backup Password",
                        placeholder = "Password (if set)",
                        isPassword = true
                    )

                    Spacer(modifier = Modifier.height(20.dp))

                    PrimaryGradientButton(
                        text = "Decrypt & Restore Data",
                        isLoading = uiState.isRestoring,
                        onClick = {
                            viewModel.restoreBackup(
                                pendingRestoreBytes!!,
                                restorePassword.ifBlank { null }
                            ) { summary ->
                                showRestorePasswordDialog = false
                                restoreSummaryData = summary
                                showSuccessDialog = true
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }

    // Restore Success Celebratory Dialog
    if (showSuccessDialog && restoreSummaryData != null) {
        val s = restoreSummaryData!!
        BasicAlertDialog(onDismissRequest = { showSuccessDialog = false }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.5.dp, GlassBorderEmerald, shape)
                    .padding(24.dp)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(
                        modifier = Modifier
                            .size(60.dp)
                            .clip(CircleShape)
                            .background(Color(0x3310B981)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = "🎉", fontSize = 32.sp)
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Text(
                        text = "All Data Restored!",
                        color = TextPrimary,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = "Successfully restored ${s.expensesRestored} expenses, ${s.budgetsRestored} budgets, and ${s.categoriesRestored} categories from backup date ${s.backupDate}.",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        lineHeight = 18.sp
                    )

                    Spacer(modifier = Modifier.height(22.dp))

                    PrimaryGradientButton(
                        text = "Awesome, View Finances!",
                        onClick = {
                            showSuccessDialog = false
                            onNavigateBack()
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }
}
