package br.com.agendapro.ai.data.repository

import br.com.agendapro.ai.data.local.HabitDao
import br.com.agendapro.ai.data.local.HabitEntity
import java.time.LocalDate
import java.util.UUID
import kotlinx.coroutines.flow.Flow

class HabitRepository(private val dao: HabitDao) {
    val habits: Flow<List<HabitEntity>> = dao.observeAll()

    suspend fun add(name: String) {
        val cleanName = name.trim()
        if (cleanName.isNotEmpty()) {
            dao.upsert(HabitEntity(UUID.randomUUID().toString(), cleanName, System.currentTimeMillis()))
        }
    }

    suspend fun toggleToday(habit: HabitEntity) {
        val today = LocalDate.now()
        if (habit.lastCompletedDate == today.toString()) {
            dao.upsert(habit.copy(lastCompletedDate = null, currentStreak = habit.streakBeforeToday))
        } else {
            val streak = if (habit.lastCompletedDate == today.minusDays(1).toString()) habit.currentStreak + 1 else 1
            dao.upsert(habit.copy(lastCompletedDate = today.toString(), currentStreak = streak, streakBeforeToday = habit.currentStreak))
        }
    }

    suspend fun delete(id: String) = dao.delete(id)
}
