package br.com.agendapro.ai.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface TaskDao {
    @Query("SELECT * FROM tasks WHERE isTrashed = 0 ORDER BY dueDate ASC, dueTime ASC")
    fun observeActiveTasks(): Flow<List<TaskEntity>>

    @Query("SELECT * FROM tasks WHERE isFavorite = 1 AND isTrashed = 0 ORDER BY dueDate ASC")
    fun observeFavorites(): Flow<List<TaskEntity>>

    @Query("SELECT * FROM tasks WHERE isCompleted = 1 AND isTrashed = 0 ORDER BY completedAt DESC")
    fun observeCompleted(): Flow<List<TaskEntity>>

    @Query("SELECT * FROM tasks WHERE isTrashed = 1 ORDER BY trashedAt DESC")
    fun observeTrash(): Flow<List<TaskEntity>>

    @Query("SELECT * FROM tasks WHERE id = :id LIMIT 1")
    suspend fun getById(id: String): TaskEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun upsert(task: TaskEntity)

    @Query("UPDATE tasks SET isCompleted = :completed, completedAt = :completedAt, updatedAt = :now WHERE id = :id")
    suspend fun setCompleted(id: String, completed: Boolean, completedAt: Long?, now: Long)

    @Query("UPDATE tasks SET isFavorite = :favorite, updatedAt = :now WHERE id = :id")
    suspend fun setFavorite(id: String, favorite: Boolean, now: Long)

    @Query("UPDATE tasks SET colorKey = :colorKey, updatedAt = :now WHERE id = :id")
    suspend fun setColor(id: String, colorKey: String, now: Long)

    @Query("UPDATE tasks SET isTrashed = :trashed, trashedAt = :trashedAt, updatedAt = :now WHERE id = :id")
    suspend fun setTrashed(id: String, trashed: Boolean, trashedAt: Long?, now: Long)

    @Query("DELETE FROM tasks WHERE id = :id")
    suspend fun deletePermanently(id: String)

    @Query("DELETE FROM tasks WHERE isTrashed = 1")
    suspend fun emptyTrash()

    @Query("SELECT * FROM tasks WHERE reminderEnabled = 1 AND isCompleted = 0 AND isTrashed = 0 AND reminderEpochMillis > :now")
    suspend fun getPendingReminders(now: Long): List<TaskEntity>
}
