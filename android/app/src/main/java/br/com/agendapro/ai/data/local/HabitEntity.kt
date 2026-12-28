package br.com.agendapro.ai.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "habits")
data class HabitEntity(
    @PrimaryKey val id: String,
    val name: String,
    val createdAt: Long,
    val lastCompletedDate: String? = null,
    val currentStreak: Int = 0,
    val streakBeforeToday: Int = 0
)
