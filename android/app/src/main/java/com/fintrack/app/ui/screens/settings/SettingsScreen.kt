package com.fintrack.app.ui.screens.settings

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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.data.api.ApiClient
import com.fintrack.app.data.storage.TokenManager
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SettingsScreen(
    authViewModel: AuthViewModel,
    tokenManager: TokenManager,
    onNavigateToCategories: () -> Unit,
    onNavigateToBackup: () -> Unit,
    onLogout: () -> Unit
) {
    val authState by authViewModel.uiState.collectAsState()
    var showServerConfigDialog by remember { mutableStateOf(false) }
    var currentBaseUrl by remember { mutableStateOf(tokenManager.getBaseUrl()) }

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
            Text(
                text = "Settings & Options",
                color = TextPrimary,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(20.dp))

            // User Profile Summary Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .glassCard(shape = RoundedCornerShape(22.dp))
                    .padding(18.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(CircleShape)
                            .background(Color(0x3310B981)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = authState.currentUser?.fullName?.take(1)?.uppercase() ?: "U",
                            color = EmeraldPrimary,
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Spacer(modifier = Modifier.width(14.dp))

                    Column {
                        Text(
                            text = authState.currentUser?.fullName ?: "User",
                            color = TextPrimary,
                            fontSize = 17.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = authState.currentUser?.email ?: "",
                            color = TextSecondary,
                            fontSize = 13.sp
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "Preferences & Data",
                color = TextPrimary,
                fontSize = 15.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(10.dp))

            // Options List
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                // 1. Biometric Lock (Fingerprint & Face Unlock)
                val context = androidx.compose.ui.platform.LocalContext.current
                val activity = context as? androidx.fragment.app.FragmentActivity
                var isBiometricActive by remember { mutableStateOf(tokenManager.isBiometricEnabled()) }
                var biometricStatusText by remember { mutableStateOf<String?>(null) }

                SettingsSwitchItem(
                    title = "Biometric App Lock",
                    subtitle = if (isBiometricActive) "Active (Fingerprint & Face Unlock)" else "Require biometric scan to open app",
                    icon = Icons.Default.Fingerprint,
                    iconTint = EmeraldPrimary,
                    checked = isBiometricActive,
                    onCheckedChange = { enable ->
                        if (enable) {
                            if (activity != null && com.fintrack.app.utils.BiometricHelper.isBiometricSupported(context)) {
                                com.fintrack.app.utils.BiometricHelper.authenticate(
                                    activity = activity,
                                    title = "Enable Biometric Security",
                                    subtitle = "Confirm fingerprint or face to activate lock",
                                    onSuccess = {
                                        tokenManager.setBiometricEnabled(true)
                                        isBiometricActive = true
                                        biometricStatusText = "Biometric lock activated successfully"
                                    },
                                    onError = { err ->
                                        tokenManager.setBiometricEnabled(false)
                                        isBiometricActive = false
                                        biometricStatusText = "Failed: $err"
                                    },
                                    onCancel = {
                                        tokenManager.setBiometricEnabled(false)
                                        isBiometricActive = false
                                    }
                                )
                            } else {
                                biometricStatusText = "Biometric sensor not enrolled or supported"
                            }
                        } else {
                            tokenManager.setBiometricEnabled(false)
                            isBiometricActive = false
                            biometricStatusText = "Biometric lock disabled"
                        }
                    }
                )

                if (biometricStatusText != null) {
                    Text(
                        text = biometricStatusText ?: "",
                        color = if (isBiometricActive) EmeraldLight else RoseDanger,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(horizontal = 8.dp)
                    )
                }

                // 2. Backup & Restore
                SettingsOptionItem(
                    title = "Encrypted Backup & Restore",
                    subtitle = "Export or restore expense_backup.enc file",
                    icon = Icons.Default.CloudSync,
                    iconTint = EmeraldLight,
                    onClick = onNavigateToBackup
                )

                // 3. Manage Categories
                SettingsOptionItem(
                    title = "Custom Categories",
                    subtitle = "Add, edit colors or remove categories",
                    icon = Icons.Default.Category,
                    iconTint = CyanAccent,
                    onClick = onNavigateToCategories
                )

                // 4. API Server Connection Configuration
                SettingsOptionItem(
                    title = "Backend Server URL",
                    subtitle = currentBaseUrl,
                    icon = Icons.Default.Dns,
                    iconTint = IndigoAccent,
                    onClick = { showServerConfigDialog = true }
                )
            }

            Spacer(modifier = Modifier.height(32.dp))

            // Logout Button
            SecondaryGlassButton(
                text = "Log Out of Account",
                icon = Icons.Default.Logout,
                textColor = RoseDanger,
                borderColor = Color(0x40F43F5E),
                onClick = { authViewModel.logout(onLogout) },
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(90.dp))
        }
    }

    if (showServerConfigDialog) {
        ServerConfigDialog(
            viewModel = authViewModel,
            onDismiss = {
                currentBaseUrl = tokenManager.getBaseUrl()
                showServerConfigDialog = false
            }
        )
    }
}

@Composable
fun SettingsOptionItem(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconTint: Color,
    onClick: () -> Unit
) {
    val shape = RoundedCornerShape(18.dp)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(Color(0xFF161F30))
            .border(1.dp, GlassBorderStroke, shape)
            .clickable(onClick = onClick)
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(iconTint.copy(alpha = 0.15f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = iconTint,
                        modifier = Modifier.size(22.dp)
                    )
                }

                Spacer(modifier = Modifier.width(14.dp))

                Column {
                    Text(
                        text = title,
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = subtitle,
                        color = TextMuted,
                        fontSize = 12.sp,
                        maxLines = 1
                    )
                }
            }

            Icon(
                imageVector = Icons.Default.ChevronRight,
                contentDescription = null,
                tint = TextMuted,
                modifier = Modifier.size(20.dp)
            )
        }
    }
}

@Composable
fun SettingsSwitchItem(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconTint: Color,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    val shape = RoundedCornerShape(18.dp)
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .clip(shape)
            .background(Color(0xFF161F30))
            .border(1.dp, GlassBorderStroke, shape)
            .padding(16.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.weight(1f),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(42.dp)
                        .clip(CircleShape)
                        .background(iconTint.copy(alpha = 0.15f)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = iconTint,
                        modifier = Modifier.size(22.dp)
                    )
                }

                Spacer(modifier = Modifier.width(14.dp))

                Column {
                    Text(
                        text = title,
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = subtitle,
                        color = TextMuted,
                        fontSize = 12.sp,
                        maxLines = 1
                    )
                }
            }

            Switch(
                checked = checked,
                onCheckedChange = onCheckedChange,
                colors = SwitchDefaults.colors(
                    checkedThumbColor = Color.White,
                    checkedTrackColor = EmeraldPrimary,
                    uncheckedThumbColor = TextMuted,
                    uncheckedTrackColor = Color(0xFF0F172A)
                )
            )
        }
    }
}

