package com.fintrack.app.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.TrendingUp
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.fintrack.app.data.models.AIForecastResponse
import com.fintrack.app.ui.theme.*

@Composable
fun HeroSpendCard(
    totalSpent: Double,
    totalBudget: Double,
    modifier: Modifier = Modifier
) {
    val percentage = if (totalBudget > 0) (totalSpent / totalBudget).toFloat().coerceIn(0f, 1.5f) else 0f
    val animatedProgress by animateFloatAsState(targetValue = percentage.coerceAtMost(1f), label = "hero_progress")
    val isOver = totalBudget > 0 && totalSpent > totalBudget
    val remaining = (totalBudget - totalSpent).coerceAtLeast(0.0)

    val shape = RoundedCornerShape(26.dp)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                Brush.verticalGradient(
                    listOf(
                        Color(0xFF1E293B),
                        Color(0xFF0F172A),
                        Color(0xFF0B0F17)
                    )
                )
            )
            .border(1.2.dp, if (isOver) Color(0x80F43F5E) else GlassBorderEmerald, shape)
            .padding(22.dp)
    ) {
        Column {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Total Monthly Spent",
                    color = TextSecondary,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Medium
                )
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (isOver) Color(0x33F43F5E) else Color(0x3310B981))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = if (totalBudget > 0) "${(percentage * 100).toInt()}% Used" else "No Budget Cap",
                        color = if (isOver) RoseDanger else EmeraldLight,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            Text(
                text = "₹${String.format("%,.2f", totalSpent)}",
                color = TextPrimary,
                fontSize = 32.sp,
                fontWeight = FontWeight.Bold
            )

            Spacer(modifier = Modifier.height(14.dp))

            // Animated Linear Progress
            LinearProgressIndicator(
                progress = { animatedProgress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp)
                    .clip(CircleShape),
                color = if (isOver) RoseDanger else EmeraldPrimary,
                trackColor = Color(0xFF334155)
            )

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "Monthly Budget",
                        color = TextMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = if (totalBudget > 0) "₹${String.format("%,.0f", totalBudget)}" else "Not Set",
                        color = TextPrimary,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = if (isOver) "Over Budget By" else "Remaining Budget",
                        color = if (isOver) RoseDanger else TextMuted,
                        fontSize = 12.sp
                    )
                    Text(
                        text = if (isOver) "₹${String.format("%,.0f", totalSpent - totalBudget)}" else "₹${String.format("%,.0f", remaining)}",
                        color = if (isOver) RoseDanger else EmeraldLight,
                        fontSize = 14.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }
    }
}

@Composable
fun AIForecastCard(
    forecast: AIForecastResponse?,
    modifier: Modifier = Modifier
) {
    if (forecast == null) return

    val shape = RoundedCornerShape(22.dp)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(shape)
            .background(
                Brush.linearGradient(
                    listOf(
                        Color(0x336366F1),
                        Color(0x1A06B6D4),
                        Color(0xFF161F30)
                    )
                )
            )
            .border(1.dp, Color(0x406366F1), shape)
            .padding(18.dp)
    ) {
        Column {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Default.AutoAwesome,
                        contentDescription = "AI Forecast",
                        tint = CyanAccent,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "AI Spending Forecast",
                        color = TextPrimary,
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x3306B6D4))
                        .padding(horizontal = 8.dp, vertical = 4.dp)
                ) {
                    Text(
                        text = "Predictive AI",
                        color = CyanAccent,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Column {
                    Text(
                        text = "Month-End Projection",
                        color = TextSecondary,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "₹${String.format("%,.0f", forecast.monthEndProjection)}",
                        color = TextPrimary,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Column(horizontalAlignment = Alignment.End) {
                    Text(
                        text = "Safe Daily Allowance",
                        color = TextSecondary,
                        fontSize = 12.sp
                    )
                    Text(
                        text = "₹${String.format("%,.0f", forecast.safeDailyAllowance)}/day",
                        color = EmeraldLight,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }

            if (forecast.anomalies.isNotEmpty()) {
                Spacer(modifier = Modifier.height(10.dp))
                val topAnomaly = forecast.anomalies.first()
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0x26F59E0B))
                        .padding(8.dp)
                ) {
                    Text(
                        text = "⚠️ Anomaly: ${topAnomaly.title} (₹${String.format("%,.0f", topAnomaly.amount)}) — ${topAnomaly.reason}",
                        color = AmberWarning,
                        fontSize = 12.sp,
                        lineHeight = 16.sp
                    )
                }
            }
        }
    }
}
