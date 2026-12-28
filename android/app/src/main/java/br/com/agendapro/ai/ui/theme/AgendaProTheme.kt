package br.com.agendapro.ai.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BrandBlack = Color(0xFF111116)
val BrandWhite = Color(0xFFF7F5FA)
val BrandPurple = Color(0xFF9B78F2)
val BrandLavender = Color(0xFFC6B3FF)
val BrandGray = Color(0xFF9894A2)
val SurfaceRaised = Color(0xFF1B1A22)
val SurfaceCard = Color(0xFF211F29)
val BorderSubtle = Color(0xFF33313C)
val SuccessGreen = Color(0xFF62D6A3)
val WarningAmber = Color(0xFFFFC66D)

private val DarkPalette = darkColorScheme(
    primary = BrandLavender,
    onPrimary = Color(0xFF251A42),
    secondary = BrandPurple,
    tertiary = SuccessGreen,
    background = BrandBlack,
    surface = SurfaceRaised,
    surfaceVariant = SurfaceCard,
    onBackground = BrandWhite,
    onSurface = BrandWhite,
    onSurfaceVariant = Color(0xFFB5B0BE),
    outline = BorderSubtle,
    error = Color(0xFFFF858D)
)

private val LightPalette = lightColorScheme(
    primary = Color(0xFF7046CE),
    onPrimary = BrandWhite,
    secondary = BrandPurple,
    tertiary = Color(0xFF188A63),
    background = Color(0xFFF7F6FA),
    surface = BrandWhite,
    surfaceVariant = Color(0xFFEDEAF3),
    onBackground = Color(0xFF19171F),
    onSurface = Color(0xFF19171F),
    onSurfaceVariant = Color(0xFF625E6B),
    outline = Color(0xFFE1DDE8)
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
