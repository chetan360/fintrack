package com.fintrack.app.ui.theme

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

fun Modifier.glassCard(
    shape: Shape = RoundedCornerShape(20.dp),
    backgroundColor: Color = GlassCardBackground,
    borderColor: Color = GlassBorderStroke,
    borderWidth: Dp = 1.dp,
    elevation: Dp = 0.dp
): Modifier = this
    .then(if (elevation > 0.dp) Modifier.shadow(elevation, shape) else Modifier)
    .clip(shape)
    .background(backgroundColor, shape)
    .border(borderWidth, borderColor, shape)

fun Modifier.emeraldGlassCard(
    shape: Shape = RoundedCornerShape(24.dp)
): Modifier = this
    .clip(shape)
    .background(
        Brush.linearGradient(
            listOf(
                Color(0x2610B981),
                Color(0x0D10B981),
                Color(0x80161F30)
            )
        ),
        shape
    )
    .border(1.dp, GlassBorderEmerald, shape)

fun Modifier.auroraBackground(): Modifier = this
    .background(DarkBackground)
    .drawBehind {
        // Subtle top-left emerald glow
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x1F10B981), Color.Transparent),
                center = androidx.compose.ui.geometry.Offset(0f, 0f),
                radius = size.width * 0.8f
            )
        )
        // Subtle center-right purple glow
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x148B5CF6), Color.Transparent),
                center = androidx.compose.ui.geometry.Offset(size.width, size.height * 0.4f),
                radius = size.width * 0.7f
            )
        )
    }

fun Modifier.emeraldButtonGradient(
    shape: Shape = RoundedCornerShape(16.dp)
): Modifier = this
    .clip(shape)
    .background(
        Brush.horizontalGradient(
            listOf(
                EmeraldPrimary,
                EmeraldDark
            )
        ),
        shape
    )
