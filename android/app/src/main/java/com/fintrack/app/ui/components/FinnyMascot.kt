package com.fintrack.app.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Translate
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.ui.theme.*
import kotlin.random.Random

enum class MascotState(
    val emoji: String,
    val titleEn: String,
    val titleMr: String,
    val defaultMessageEn: String,
    val defaultMessageMr: String,
    val badgeColor: Color
) {
    THRIVING(
        "🥳",
        "Thriving & Saving!",
        "उत्कृष्ट बचत सुरू आहे!",
        "You're crushing your savings goals! Keep this momentum going.",
        "खूप छान! तुम्ही बजेटच्या आत आहात आणि उत्तम बचत करत आहात.",
        EmeraldPrimary
    ),
    ON_TRACK(
        "😌",
        "Healthy Pacing",
        "खर्च योग्य नियंत्रणात आहे",
        "Your spending pace is steady. You're well within your limit.",
        "तुमचा खर्च योग्य गतीने चालला आहे. काळजीचे कारण नाही.",
        CyanAccent
    ),
    CAUTIOUS(
        "😬",
        "Approaching Limit",
        "सावध रहा! मर्यादा जवळ येत आहे",
        "You've spent over 85% of your budget. Watch discretionary expenses!",
        "८५% पेक्षा जास्त बजेट खर्च झाले आहे. विनाकारण खर्च टाळा!",
        AmberWarning
    ),
    OVER_BUDGET(
        "😱",
        "Budget Exceeded!",
        "बजेट मर्यादा ओलांडली!",
        "Budget limit crossed! Tap me to see instant AI recovery recommendations.",
        "बजेट संपले आहे! त्वरित AI सल्ल्यासाठी येथे टॅप करा.",
        RoseDanger
    ),
    NO_BUDGET(
        "🤔",
        "Set a Budget Goal",
        "बजेट ठरवा",
        "Set a monthly budget cap so I can guide your savings and spending pacing!",
        "महिन्याचे बजेट सेट करा जेणेकरून मी तुम्हाला योग्य सल्ला देऊ शकेन!",
        IndigoAccent
    )
}

@Composable
fun FinnyMascot(
    totalSpent: Double,
    totalBudget: Double,
    isMarathiDefault: Boolean = false,
    modifier: Modifier = Modifier
) {
    var isMarathi by remember { mutableStateOf(isMarathiDefault) }
    var pokeCount by remember { mutableIntStateOf(0) }

    val mascotState = when {
        totalBudget <= 0 -> MascotState.NO_BUDGET
        totalSpent > totalBudget -> MascotState.OVER_BUDGET
        totalSpent >= totalBudget * 0.85 -> MascotState.CAUTIOUS
        totalSpent >= totalBudget * 0.60 -> MascotState.ON_TRACK
        else -> MascotState.THRIVING
    }

    // Interactive Poke Tips
    val tipsEn = listOf(
        "💡 50/30/20 Rule: 50% Needs, 30% Wants, 20% Savings!",
        "☕ Small daily cuts (like snacks or coffee) save ₹3,000+ monthly.",
        "📊 Logging every transaction immediately prevents month-end surprises.",
        "🎯 Review category spending every Sunday to stay on track."
    )
    val tipsMr = listOf(
        "💡 ५०/३०/२० नियम: ५०% गरजा, ३०% इच्छा, २०% बचत!",
        "☕ दररोजचे छोटे छोटे अनावश्यक खर्च टाळल्यास महिन्याला ₹३,०००+ वाचू शकतात.",
        "📊 प्रत्येक खर्च लगेच नोंदवल्यास पैशांची बचत सोपी होते.",
        "🎯 दर आठवड्याला आपल्या खर्चाचा आढावा घ्या."
    )

    val currentDialogue = remember(mascotState, isMarathi, pokeCount) {
        if (pokeCount > 0) {
            val list = if (isMarathi) tipsMr else tipsEn
            list[pokeCount % list.size]
        } else {
            if (isMarathi) mascotState.defaultMessageMr else mascotState.defaultMessageEn
        }
    }

    val infiniteTransition = rememberInfiniteTransition(label = "mascot_bounce")
    val bounceY by infiniteTransition.animateFloat(
        initialValue = 0f,
        targetValue = -8f,
        animationSpec = infiniteRepeatable(
            animation = tween(1200, easing = FastOutSlowInEasing),
            repeatMode = RepeatMode.Reverse
        ),
        label = "bounce"
    )

    val shape = RoundedCornerShape(24.dp)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                Brush.linearGradient(
                    listOf(
                        Color(0x261E293B),
                        Color(0x1A10B981),
                        Color(0x33111827)
                    )
                )
            )
            .border(1.dp, GlassBorderStroke, shape)
            .padding(18.dp)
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
                            .background(mascotState.badgeColor)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = if (isMarathi) mascotState.titleMr else mascotState.titleEn,
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                // Bilingual Toggle Button
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x33334155))
                        .clickable { isMarathi = !isMarathi }
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Translate,
                        contentDescription = "Translate",
                        tint = EmeraldLight,
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = if (isMarathi) "मराठी" else "ENG",
                        color = TextPrimary,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Animated Emoji Avatar
                Box(
                    modifier = Modifier
                        .offset(y = bounceY.dp)
                        .size(56.dp)
                        .clip(CircleShape)
                        .background(
                            Brush.radialGradient(
                                listOf(Color(0x4010B981), Color(0x1010B981))
                            )
                        )
                        .border(1.5.dp, GlassBorderEmerald, CircleShape)
                        .clickable { pokeCount++ },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = mascotState.emoji,
                        fontSize = 30.sp
                    )
                }

                Spacer(modifier = Modifier.width(14.dp))

                // Speech Bubble
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0x4D161F30))
                        .border(1.dp, Color(0x3364748B), RoundedCornerShape(16.dp))
                        .padding(12.dp)
                ) {
                    Text(
                        text = currentDialogue,
                        color = TextPrimary,
                        fontSize = 13.sp,
                        lineHeight = 18.sp,
                        fontWeight = FontWeight.Medium
                    )
                }
            }
        }
    }
}
