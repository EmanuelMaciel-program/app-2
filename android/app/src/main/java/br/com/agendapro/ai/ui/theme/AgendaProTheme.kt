package br.com.agendapro.ai.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BrandBlack = Color(0xFF17151D)
val BrandWhite = Color(0xFFFFFFFF)
val BrandPurple = Color(0xFF8252D8)
val BrandLavender = Color(0xFFB99AF5)
val BrandGray = Color(0xFF85818E)

private val DarkPalette = darkColorScheme(
    primary = BrandLavender,
    onPrimary = BrandBlack,
    secondary = BrandPurple,
    background = BrandBlack,
    surface = Color(0xFF201D28),
    onBackground = BrandWhite,
    onSurface = BrandWhite,
    onSurfaceVariant = Color(0xFFB8B3C4),
    outline = Color(0xFF312C3D)
)

private val LightPalette = lightColorScheme(
    primary = BrandPurple,
    onPrimary = BrandWhite,
    secondary = BrandLavender,
    background = Color(0xFFF8F7FA),
    surface = BrandWhite,
    onBackground = BrandBlack,
    onSurface = BrandBlack,
    onSurfaceVariant = BrandGray,
    outline = Color(0xFFE7E4EE)
)

@Composable
fun AgendaProTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
