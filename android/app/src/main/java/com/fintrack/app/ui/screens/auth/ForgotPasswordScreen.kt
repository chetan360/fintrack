package com.fintrack.app.ui.screens.auth

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel

@Composable
fun ForgotPasswordScreen(
    viewModel: AuthViewModel,
    onNavigateToLogin: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()

    var email by remember { mutableStateOf("") }
    var otpToken by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var step by remember { mutableIntStateOf(1) } // 1: Enter email, 2: Enter OTP & New Password

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground()
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = if (step == 1) "Forgot Password" else "Reset Password",
                color = TextPrimary,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold
            )

            Text(
                text = if (step == 1) "Enter your email to receive recovery code" else "Enter the OTP sent to your email",
                color = TextSecondary,
                fontSize = 14.sp,
                modifier = Modifier.padding(top = 4.dp)
            )

            Spacer(modifier = Modifier.height(28.dp))

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .glassCard(shape = RoundedCornerShape(24.dp), elevation = 4.dp)
                    .padding(20.dp)
            ) {
                Column {
                    if (step == 1) {
                        CustomTextField(
                            value = email,
                            onValueChange = { email = it; viewModel.clearError() },
                            label = "Email Address",
                            placeholder = "you@example.com",
                            leadingIcon = Icons.Default.Email
                        )

                        if (uiState.errorMessage != null) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = uiState.errorMessage ?: "",
                                color = RoseDanger,
                                fontSize = 13.sp
                            )
                        }

                        Spacer(modifier = Modifier.height(20.dp))

                        PrimaryGradientButton(
                            text = "Send Recovery Code",
                            isLoading = uiState.isLoading,
                            onClick = {
                                viewModel.forgotPassword(email) {
                                    step = 2
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        )
                    } else {
                        Text(
                            text = "Verification Code (OTP)",
                            color = TextSecondary,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.padding(bottom = 8.dp)
                        )

                        OtpInputBoxes(
                            otpValue = otpToken,
                            onOtpChange = { otpToken = it; viewModel.clearError() }
                        )

                        Spacer(modifier = Modifier.height(16.dp))

                        CustomTextField(
                            value = newPassword,
                            onValueChange = { newPassword = it; viewModel.clearError() },
                            label = "New Password",
                            placeholder = "••••••••",
                            leadingIcon = Icons.Default.Lock,
                            isPassword = true
                        )

                        if (uiState.errorMessage != null) {
                            Spacer(modifier = Modifier.height(12.dp))
                            Text(
                                text = uiState.errorMessage ?: "",
                                color = RoseDanger,
                                fontSize = 13.sp
                            )
                        }

                        Spacer(modifier = Modifier.height(20.dp))

                        PrimaryGradientButton(
                            text = "Update Password & Login",
                            isLoading = uiState.isLoading,
                            onClick = {
                                viewModel.resetPassword(email, otpToken, newPassword) {
                                    onNavigateToLogin()
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Text(
                text = "Back to Sign In",
                color = EmeraldPrimary,
                fontSize = 14.sp,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.clickable { onNavigateToLogin() }
            )
        }
    }
}
