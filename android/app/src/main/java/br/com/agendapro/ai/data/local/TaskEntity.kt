package br.com.agendapro.ai.data.local

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "tasks",
    indices = [
        Index(value = ["dueDate", "isTrashed"]),
        Index(value = ["isFavorite", "isTrashed"]),
        Index(value = ["isCompleted", "isTrashed"])
    ]
)
data class TaskEntity(
    @PrimaryKey val id: String,
    val title: String,
    val description: String = "",
    val notes: String = "",
    val createdAt: Long,
    val updatedAt: Long,
    val dueDate: String,           // yyyy-MM-dd
    val dueTime: String? = null,   // HH:mm
    val priority: String = "MEDIUM",
    val colorKey: String = "PURPLE",
    val category: String = "Pessoal",
    val isCompleted: Boolean = false,
    val completedAt: Long? = null,
    val isFavorite: Boolean = false,
    val isTrashed: Boolean = false,
    val trashedAt: Long? = null,
    val reminderEnabled: Boolean = false,
    val reminderEpochMillis: Long? = null
)
