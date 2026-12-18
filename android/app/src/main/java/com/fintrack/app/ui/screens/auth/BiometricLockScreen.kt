package com.fintrack.app.ui.screens.auth

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Fingerprint
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Logout
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.fragment.app.FragmentActivity
import com.fintrack.app.data.storage.TokenManager
import com.fintrack.app.ui.components.PrimaryGradientButton
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel
import com.fintrack.app.utils.BiometricHelper

@Composable
fun BiometricLockScreen(
    tokenManager: TokenManager,
    authViewModel: AuthViewModel,
    onUnlocked: () -> Unit,
    onLogout: () -> Unit
) {
    val context = LocalContext.current
    val activity = context as? FragmentActivity
    val user = tokenManager.getUser()

    var errorMessage by remember { mutableStateOf<String?>(null) }

    // Pulsing animation for fingerprint icon
    val infiniteTransition = rememberInfiniteTransition(label = "pulse")
    val pulseScale by infiniteTransition.animateFloat(
        initialValue = 1.0f,
        targetValue = 1.12f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "scale"
    )

    fun triggerBiometricPrompt() {
        if (activity == null) {
            errorMessage = "Biometric context not available"
            return
        }
        errorMessage = null
        BiometricHelper.authenticate(
            activity = activity,
            title = "Unlock FinTrack",
            subtitle = "Verify fingerprint or face to open vault",
            onSuccess = {
                onUnlocked()
            },
            onError = { error ->
                errorMessage = error
            },
            onCancel = {
                errorMessage = "Authentication cancelled"
            }
        )
    }

    // Auto-prompt biometric on screen launch
    LaunchedEffect(Unit) {
        triggerBiometricPrompt()
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground(),
        contentAlignment = Alignment.Center
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // App Lock Shield / Icon
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .scale(pulseScale)
                    .clip(CircleShape)
                    .background(
                        Brush.radialGradient(
                            colors = listOf(
                                Color(0x3310B981),
                                Color(0x1110B981),
                                Color.Transparent
                            )
                        )
                    )
                    .border(2.dp, GlassBorderEmerald, CircleShape)
                    .clickable { triggerBiometricPrompt() },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Fingerprint,
                    contentDescription = "Biometric Unlock",
                    tint = EmeraldPrimary,
                    modifier = Modifier.size(54.dp)
                )
            }

            Spacer(modifier = Modifier.height(28.dp))

            Text(
                text = "FinTrack Vault Locked",
                color = TextPrimary,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = if (user?.fullName != null) "Welcome back, ${user.fullName}" else "Authenticate to view your finances",
                color = TextSecondary,
                fontSize = 14.sp,
                textAlign = TextAlign.Center
            )

            if (errorMessage != null) {
                Spacer(modifier = Modifier.height(18.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x33F43F5E))
                        .border(1.dp, Color(0x66F43F5E), RoundedCornerShape(12.dp))
                        .padding(12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = errorMessage ?: "",
                        color = Color(0xFFFDA4AF),
                        fontSize = 13.sp,
                        textAlign = TextAlign.Center
                    )
                }
            }

            Spacer(modifier = Modifier.height(36.dp))

            // Primary Unlock Button
            PrimaryGradientButton(
                text = "Unlock with Biometrics",
                icon = Icons.Default.Fingerprint,
                onClick = { triggerBiometricPrompt() },
                modifier = Modifier.fillMaxWidth()
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Secondary Option: Log Out or Use Password
            TextButton(
                onClick = {
                    authViewModel.logout(onLogout)
                }
            ) {
                Icon(
                    imageVector = Icons.Default.Logout,
                    contentDescription = null,
                    tint = TextMuted,
                    modifier = Modifier.size(16.dp)
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                    text = "Log In with Different Account",
                    color = TextMuted,
                    fontSize = 13.sp
                )
            }
        }
    }
}
