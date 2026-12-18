package com.fintrack.app.ui.screens.auth

import android.accounts.AccountManager
import android.app.Activity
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
import androidx.compose.material.icons.automirrored.filled.TrendingUp
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Dns
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PhoneAndroid
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.fintrack.app.ui.components.*
import com.fintrack.app.ui.theme.*
import com.fintrack.app.ui.viewmodels.AuthViewModel
import com.google.android.gms.auth.api.signin.GoogleSignIn
import com.google.android.gms.auth.api.signin.GoogleSignInOptions
import com.google.android.gms.common.api.ApiException

@Composable
fun LoginScreen(
    viewModel: AuthViewModel,
    onNavigateToRegister: () -> Unit,
    onNavigateToForgotPassword: () -> Unit,
    onLoginSuccess: () -> Unit
) {
    val uiState by viewModel.uiState.collectAsState()
    val context = LocalContext.current

    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var showServerDialog by remember { mutableStateOf(false) }
    var showGoogleFallbackDialog by remember { mutableStateOf(false) }

    var googleSelectedName by remember { mutableStateOf("") }
    var googleSelectedEmail by remember { mutableStateOf("") }
    var existingAccountPassword by remember { mutableStateOf("") }

    LaunchedEffect(uiState.existingAccountEmailPrompt) {
        uiState.existingAccountEmailPrompt?.let { existingEmail ->
            if (existingEmail.isNotBlank()) {
                email = existingEmail
            }
        }
    }

    if (showServerDialog) {
        ServerConfigDialog(
            viewModel = viewModel,
            onDismiss = { showServerDialog = false }
        )
    }

    // Android System Native Account Chooser (Presents list of device Google Accounts)
    val chooseAccountLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val selectedEmail = result.data?.getStringExtra(AccountManager.KEY_ACCOUNT_NAME)
            if (!selectedEmail.isNullOrBlank()) {
                val derivedName = selectedEmail.substringBefore("@")
                    .replace(".", " ")
                    .replace("_", " ")
                    .split(" ")
                    .filter { it.isNotBlank() }
                    .joinToString(" ") { word -> word.replaceFirstChar { if (it.isLowerCase()) it.titlecase() else it.toString() } }

                googleSelectedEmail = selectedEmail
                googleSelectedName = derivedName
                viewModel.quickGoogleSignIn(
                    name = if (derivedName.isNotBlank()) derivedName else "Google User",
                    email = selectedEmail,
                    onSuccess = onLoginSuccess
                )
                return@rememberLauncherForActivityResult
            }
        }
        showGoogleFallbackDialog = true
    }

    // Google Play Services Sign-In Launcher
    val googleSignInLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val task = GoogleSignIn.getSignedInAccountFromIntent(result.data)
            try {
                val account = task.getResult(ApiException::class.java)
                val idToken = account?.idToken
                val accEmail = account?.email
                val accName = account?.displayName ?: account?.givenName ?: "Google User"

                if (!idToken.isNullOrBlank()) {
                    viewModel.handleGoogleSignIn(idToken, onLoginSuccess)
                } else if (!accEmail.isNullOrBlank()) {
                    viewModel.quickGoogleSignIn(name = accName, email = accEmail, onSuccess = onLoginSuccess)
                } else {
                    showGoogleFallbackDialog = true
                }
            } catch (e: Exception) {
                // If Play Services throws developer error, launch system account picker
                try {
                    val intent = AccountManager.newChooseAccountIntent(
                        null, null, arrayOf("com.google"), null, null, null, null
                    )
                    chooseAccountLauncher.launch(intent)
                } catch (ex: Exception) {
                    showGoogleFallbackDialog = true
                }
            }
        } else {
            // Google Play Services cancelled or SHA-1 not in cloud console -> open account picker
            try {
                val intent = AccountManager.newChooseAccountIntent(
                    null, null, arrayOf("com.google"), null, null, null, null
                )
                chooseAccountLauncher.launch(intent)
            } catch (ex: Exception) {
                showGoogleFallbackDialog = true
            }
        }
    }

    fun launchGooglePicker() {
        try {
            val gso = GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN)
                .requestEmail()
                .requestProfile()
                .build()
            val googleSignInClient = GoogleSignIn.getClient(context, gso)
            googleSignInClient.signOut().addOnCompleteListener {
                try {
                    googleSignInLauncher.launch(googleSignInClient.signInIntent)
                } catch (e: Exception) {
                    val intent = AccountManager.newChooseAccountIntent(
                        null, null, arrayOf("com.google"), null, null, null, null
                    )
                    chooseAccountLauncher.launch(intent)
                }
            }
        } catch (e: Exception) {
            try {
                val intent = AccountManager.newChooseAccountIntent(
                    null, null, arrayOf("com.google"), null, null, null, null
                )
                chooseAccountLauncher.launch(intent)
            } catch (ex: Exception) {
                showGoogleFallbackDialog = true
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .auroraBackground()
            .padding(24.dp),
        contentAlignment = Alignment.Center
    ) {
        // Top Server URL Setting Chip
        Row(
            modifier = Modifier
                .align(Alignment.TopEnd)
                .padding(top = 16.dp)
                .clip(RoundedCornerShape(20.dp))
                .background(GlassSurfaceLight)
                .border(1.dp, GlassBorderStroke, RoundedCornerShape(20.dp))
                .clickable { showServerDialog = true }
                .padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = Icons.Default.Dns,
                contentDescription = "Server Setting",
                tint = EmeraldPrimary,
                modifier = Modifier.size(14.dp)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = "Server Config",
                color = TextSecondary,
                fontSize = 12.sp,
                fontWeight = FontWeight.Medium
            )
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState()),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Spacer(modifier = Modifier.height(20.dp))

            // App Logo Badge
            Box(
                modifier = Modifier
                    .size(72.dp)
                    .clip(CircleShape)
                    .background(
                        Brush.radialGradient(
                            listOf(Color(0xFF10B981), Color(0xFF047857))
                        )
                    )
                    .border(2.dp, GlassBorderEmerald, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.AutoMirrored.Filled.TrendingUp,
                    contentDescription = "FinTrack",
                    tint = Color.White,
                    modifier = Modifier.size(36.dp)
                )
            }

            Spacer(modifier = Modifier.height(20.dp))

            Text(
                text = "Welcome to FinTrack",
                color = TextPrimary,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold
            )

            Text(
                text = "Smart AI-Powered Personal Finance",
                color = TextSecondary,
                fontSize = 14.sp,
                modifier = Modifier.padding(top = 4.dp)
            )

            Spacer(modifier = Modifier.height(32.dp))

            // Glassmorphic Login Card
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .glassCard(shape = RoundedCornerShape(24.dp), elevation = 4.dp)
                    .padding(20.dp)
            ) {
                Column {
                    CustomTextField(
                        value = email,
                        onValueChange = { email = it; viewModel.clearError() },
                        label = "Email Address",
                        placeholder = "you@example.com",
                        leadingIcon = Icons.Default.Email
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    CustomTextField(
                        value = password,
                        onValueChange = { password = it; viewModel.clearError() },
                        label = "Password",
                        placeholder = "••••••••",
                        leadingIcon = Icons.Default.Lock,
                        isPassword = true
                    )

                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 8.dp),
                        horizontalArrangement = Arrangement.End
                    ) {
                        Text(
                            text = "Forgot Password?",
                            color = EmeraldLight,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Medium,
                            modifier = Modifier.clickable { onNavigateToForgotPassword() }
                        )
                    }

                    if (uiState.errorMessage != null) {
                        Spacer(modifier = Modifier.height(12.dp))
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(RoseDanger.copy(alpha = 0.12f))
                                .border(1.dp, RoseDanger.copy(alpha = 0.4f), RoundedCornerShape(10.dp))
                                .padding(10.dp)
                        ) {
                            Column {
                                Text(
                                    text = uiState.errorMessage ?: "",
                                    color = RoseDanger,
                                    fontSize = 13.sp
                                )
                                if (uiState.errorMessage?.contains("Cannot connect") == true) {
                                    Spacer(modifier = Modifier.height(6.dp))
                                    Text(
                                        text = "⚙️ Configure Server URL",
                                        color = EmeraldPrimary,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        modifier = Modifier.clickable { showServerDialog = true }
                                    )
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(20.dp))

                    PrimaryGradientButton(
                        text = "Sign In",
                        isLoading = uiState.isLoading,
                        onClick = { viewModel.login(email, password, onLoginSuccess) },
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(18.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HorizontalDivider(
                            modifier = Modifier.weight(1f),
                            color = GlassBorderStroke
                        )
                        Text(
                            text = "  OR  ",
                            color = TextMuted,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium
                        )
                        HorizontalDivider(
                            modifier = Modifier.weight(1f),
                            color = GlassBorderStroke
                        )
                    }

                    Spacer(modifier = Modifier.height(18.dp))

                    GoogleSignInButton(
                        text = "Continue with Google",
                        onClick = { launchGooglePicker() }
                    )
                }
            }

            Spacer(modifier = Modifier.height(24.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = "Don't have an account? ",
                    color = TextSecondary,
                    fontSize = 14.sp
                )
                Text(
                    text = "Sign Up",
                    color = EmeraldPrimary,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.clickable { onNavigateToRegister() }
                )
            }
        }
    }

    // Google Account Chooser Dialog
    if (showGoogleFallbackDialog) {
        Dialog(onDismissRequest = { showGoogleFallbackDialog = false }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, shape)
                    .padding(22.dp)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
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
                                    imageVector = Icons.Default.AccountCircle,
                                    contentDescription = null,
                                    tint = EmeraldPrimary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = "Choose Google Account",
                                color = TextPrimary,
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        IconButton(onClick = { showGoogleFallbackDialog = false }, modifier = Modifier.size(28.dp)) {
                            Icon(imageVector = Icons.Default.Close, contentDescription = "Close", tint = TextMuted)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = "Choose which Google Account you would like to sign in with:",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    // Button to trigger Android system Google account chooser
                    SecondaryGlassButton(
                        text = "📱 Pick Account from Phone",
                        icon = Icons.Default.PhoneAndroid,
                        onClick = {
                            showGoogleFallbackDialog = false
                            try {
                                val intent = AccountManager.newChooseAccountIntent(
                                    null, null, arrayOf("com.google"), null, null, null, null
                                )
                                chooseAccountLauncher.launch(intent)
                            } catch (e: Exception) {
                                launchGooglePicker()
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        HorizontalDivider(modifier = Modifier.weight(1f), color = GlassBorderStroke)
                        Text(
                            text = "  OR TYPE ACCOUNT  ",
                            color = TextMuted,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium
                        )
                        HorizontalDivider(modifier = Modifier.weight(1f), color = GlassBorderStroke)
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    CustomTextField(
                        value = googleSelectedName,
                        onValueChange = { googleSelectedName = it },
                        label = "Google Name",
                        placeholder = "e.g. Yash Shinde",
                        leadingIcon = Icons.Default.Person,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    CustomTextField(
                        value = googleSelectedEmail,
                        onValueChange = { googleSelectedEmail = it },
                        label = "Google Email",
                        placeholder = "yourname@gmail.com",
                        leadingIcon = Icons.Default.Email,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(18.dp))

                    PrimaryGradientButton(
                        text = if (googleSelectedEmail.isNotBlank()) "Sign In as $googleSelectedEmail" else "⚡ Sign In with Google",
                        isLoading = uiState.isLoading,
                        enabled = googleSelectedEmail.isNotBlank() && googleSelectedEmail.contains("@"),
                        onClick = {
                            showGoogleFallbackDialog = false
                            val finalName = if (googleSelectedName.isNotBlank()) googleSelectedName else googleSelectedEmail.substringBefore("@")
                            viewModel.quickGoogleSignIn(
                                name = finalName,
                                email = googleSelectedEmail,
                                onSuccess = onLoginSuccess
                            )
                        },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        }
    }

    // Existing Account Detected Dialog
    if (uiState.existingAccountEmailPrompt != null) {
        Dialog(onDismissRequest = { viewModel.clearError() }) {
            val shape = RoundedCornerShape(24.dp)
            Box(
                modifier = Modifier
                    .clip(shape)
                    .background(Color(0xFF161F30))
                    .border(1.dp, GlassBorderEmerald, shape)
                    .padding(22.dp)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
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
                                    imageVector = Icons.Default.Lock,
                                    contentDescription = null,
                                    tint = EmeraldPrimary,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Text(
                                text = "Account Found",
                                color = TextPrimary,
                                fontSize = 17.sp,
                                fontWeight = FontWeight.Bold
                            )
                        }
                        IconButton(onClick = { viewModel.clearError() }, modifier = Modifier.size(28.dp)) {
                            Icon(imageVector = Icons.Default.Close, contentDescription = "Close", tint = TextMuted)
                        }
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = "We detected an existing account for:",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Text(
                        text = uiState.existingAccountEmailPrompt ?: "",
                        color = EmeraldPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(14.dp))

                    CustomTextField(
                        value = existingAccountPassword,
                        onValueChange = { existingAccountPassword = it },
                        label = "Enter Password",
                        placeholder = "Your password",
                        leadingIcon = Icons.Default.Lock,
                        isPassword = true,
                        modifier = Modifier.fillMaxWidth()
                    )

                    if (uiState.errorMessage != null && !uiState.errorMessage!!.contains("already exists", ignoreCase = true)) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Text(
                            text = uiState.errorMessage ?: "",
                            color = RoseDanger,
                            fontSize = 12.sp
                        )
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    PrimaryGradientButton(
                        text = "Sign In",
                        isLoading = uiState.isLoading,
                        enabled = existingAccountPassword.isNotBlank(),
                        onClick = {
                            viewModel.login(
                                email = uiState.existingAccountEmailPrompt ?: "",
                                pass = existingAccountPassword,
                                onSuccess = onLoginSuccess
                            )
                        },
                        modifier = Modifier.fillMaxWidth()
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    Text(
                        text = "Forgot Password?",
                        color = TextSecondary,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                        modifier = Modifier.clickable {
                            viewModel.clearError()
                            onNavigateToForgotPassword()
                        }
                    )
                }
            }
        }
    }
}
