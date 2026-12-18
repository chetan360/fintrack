package com.fintrack.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Dns
import androidx.compose.material.icons.filled.ErrorOutline
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel

@Composable
fun ServerConfigDialog(
    viewModel: AuthViewModel,
    onDismiss: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    var inputUrl by remember { mutableStateOf(viewModel.getServerUrl()) }
    var testResultText by remember { mutableStateOf<String?>(null) }
    var isSuccess by remember { mutableStateOf(false) }

    Dialog(onDismissRequest = onDismiss) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .glassCard(shape = RoundedCornerShape(24.dp), elevation = 12.dp)
                .padding(22.dp)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(EmeraldGlowBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.Dns,
                            contentDescription = "Server",
                            tint = EmeraldPrimary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column {
                        Text(
                            text = "Server Configuration",
                            color = TextPrimary,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold
                        )
                        Text(
                            text = "Connect app to your backend",
                            color = TextSecondary,
                            fontSize = 12.sp
                        )
                    }
                }

                Spacer(modifier = Modifier.height(18.dp))

                // Input Field
                CustomTextField(
                    value = inputUrl,
                    onValueChange = {
                        inputUrl = it
                        testResultText = null
                    },
                    label = "Backend API URL",
                    placeholder = "http://192.168.1.13:8000",
                    leadingIcon = Icons.Default.Dns
                )

                Spacer(modifier = Modifier.height(14.dp))

                // Quick Presets
                Text(
                    text = "Quick Presets:",
                    color = TextMuted,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Medium,
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(6.dp))

                // Render Cloud Preset
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (inputUrl.contains("onrender.com")) EmeraldGlowBg else GlassSurfaceLight)
                        .border(1.dp, if (inputUrl.contains("onrender.com")) EmeraldPrimary else GlassBorderStroke, RoundedCornerShape(10.dp))
                        .clickable {
                            inputUrl = "https://fintrack-9aha.onrender.com"
                            testResultText = null
                        }
                        .padding(vertical = 10.dp, horizontal = 12.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("☁️ Render Cloud (Live Production)", color = TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            Text("https://fintrack-9aha.onrender.com", color = EmeraldLight, fontSize = 11.sp)
                        }
                        Text("Recommended", color = EmeraldPrimary, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Local Wi-Fi Preset
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (inputUrl.contains("192.168")) EmeraldGlowBg else GlassSurfaceLight)
                            .border(1.dp, if (inputUrl.contains("192.168")) EmeraldPrimary else GlassBorderStroke, RoundedCornerShape(10.dp))
                            .clickable {
                                inputUrl = "http://192.168.1.13:8000"
                                testResultText = null
                            }
                            .padding(vertical = 8.dp, horizontal = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("📱 Local Wi-Fi", color = TextPrimary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            Text("192.168.1.13", color = TextSecondary, fontSize = 9.sp)
                        }
                    }

                    // Android Emulator Preset
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (inputUrl.contains("10.0.2.2")) EmeraldGlowBg else GlassSurfaceLight)
                            .border(1.dp, if (inputUrl.contains("10.0.2.2")) EmeraldPrimary else GlassBorderStroke, RoundedCornerShape(10.dp))
                            .clickable {
                                inputUrl = "http://10.0.2.2:8000"
                                testResultText = null
                            }
                            .padding(vertical = 8.dp, horizontal = 8.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Text("💻 PC Emulator", color = TextPrimary, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                            Text("10.0.2.2:8000", color = TextSecondary, fontSize = 9.sp)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(14.dp))

                // Test Connection Status Banner
                if (testResultText != null) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (isSuccess) EmeraldGlowBg else RoseDanger.copy(alpha = 0.15f))
                            .border(1.dp, if (isSuccess) EmeraldPrimary else RoseDanger, RoundedCornerShape(10.dp))
                            .padding(10.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = if (isSuccess) Icons.Default.CheckCircle else Icons.Default.ErrorOutline,
                                contentDescription = null,
                                tint = if (isSuccess) EmeraldPrimary else RoseDanger,
                                modifier = Modifier.size(18.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = testResultText ?: "",
                                color = if (isSuccess) EmeraldLight else RoseDanger,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                    Spacer(modifier = Modifier.height(14.dp))
                }

                // Action Buttons
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    // Test Button
                    OutlinedButton(
                        onClick = {
                            viewModel.testServerConnection(inputUrl) { success, msg ->
                                isSuccess = success
                                testResultText = msg
                            }
                        },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.outlinedButtonColors(
                            contentColor = TextPrimary
                        ),
                        border = androidx.compose.foundation.BorderStroke(1.dp, GlassBorderStroke)
                    ) {
                        if (uiState.isTestingConnection) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(16.dp),
                                color = EmeraldPrimary,
                                strokeWidth = 2.dp
                            )
                        } else {
                            Icon(
                                imageVector = Icons.Default.Refresh,
                                contentDescription = "Test",
                                modifier = Modifier.size(16.dp),
                                tint = EmeraldPrimary
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Test", fontSize = 13.sp)
                        }
                    }

                    // Save Button
                    PrimaryGradientButton(
                        text = "Save & Apply",
                        modifier = Modifier.weight(1.3f),
                        onClick = {
                            viewModel.updateServerUrl(inputUrl)
                            onDismiss()
                        }
                    )
                }
            }
        }
    }
}
