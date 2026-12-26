package br.com.agendapro.ai.ui.theme

import androidx.compose.ui.graphics.Color

enum class TaskSticker(val key: String, val label: String, val color: Color) {
    PURPLE("PURPLE", "Roxo", Color(0xFF8252D8)),
    BLUE("BLUE", "Azul", Color(0xFF2563EB)),
    GREEN("GREEN", "Verde", Color(0xFF16A34A)),
    YELLOW("YELLOW", "Amarelo", Color(0xFFCA8A04)),
    ORANGE("ORANGE", "Laranja", Color(0xFFEA580C)),
    RED("RED", "Vermelho", Color(0xFFDC2626)),
    PINK("PINK", "Rosa", Color(0xFFDB2777)),
    GRAY("GRAY", "Cinza", Color(0xFF85818E));

    companion object {
        fun fromKey(key: String): TaskSticker =
            entries.firstOrNull { it.key.equals(key, ignoreCase = true) } ?: PURPLE
    }
}

enum class TaskPriority(val key: String, val label: String) {
    LOW("LOW", "Baixa"),
    MEDIUM("MEDIUM", "Média"),
    HIGH("HIGH", "Alta"),
    URGENT("URGENT", "Urgente");

    companion object {
        fun fromKey(key: String): TaskPriority =
            entries.firstOrNull { it.key.equals(key, ignoreCase = true) } ?: MEDIUM
    }
}
