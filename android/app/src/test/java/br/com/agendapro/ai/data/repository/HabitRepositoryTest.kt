package br.com.agendapro.ai.data.repository

import br.com.agendapro.ai.data.local.HabitDao
import br.com.agendapro.ai.data.local.HabitEntity
import java.time.LocalDate
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flowOf
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Test

class HabitRepositoryTest {
    @Test
    fun completingHabitTodayStartsAndUndoRestoresStreak() = runBlocking {
        val dao = FakeHabitDao(HabitEntity("habit", "Leitura", 1L, currentStreak = 3))
        val repository = HabitRepository(dao)

        repository.toggleToday(dao.habit)
        assertEquals(LocalDate.now().toString(), dao.habit.lastCompletedDate)
        assertEquals(1, dao.habit.currentStreak)

        repository.toggleToday(dao.habit)
        assertEquals(null, dao.habit.lastCompletedDate)
        assertEquals(3, dao.habit.currentStreak)
    }

    @Test
    fun completingOnConsecutiveDayContinuesStreak() = runBlocking {
        val yesterday = LocalDate.now().minusDays(1).toString()
        val dao = FakeHabitDao(HabitEntity("habit", "Leitura", 1L, yesterday, currentStreak = 4))
        val repository = HabitRepository(dao)

        repository.toggleToday(dao.habit)

        assertEquals(LocalDate.now().toString(), dao.habit.lastCompletedDate)
        assertEquals(5, dao.habit.currentStreak)
    }

    private class FakeHabitDao(var habit: HabitEntity) : HabitDao {
        override fun observeAll(): Flow<List<HabitEntity>> = flowOf(listOf(habit))
        override suspend fun upsert(habit: HabitEntity) { this.habit = habit }
        override suspend fun delete(id: String) { if (habit.id == id) habit = habit.copy(name = "") }
    }
}
