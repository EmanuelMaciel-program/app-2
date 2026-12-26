package br.com.agendapro.ai.data.repository

import android.content.Context
import br.com.agendapro.ai.data.local.TaskDao
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.notifications.ReminderScheduler
import kotlinx.coroutines.flow.Flow
import java.util.UUID

class TaskRepository(
    private val dao: TaskDao,
    private val context: Context
) {
    val activeTasks: Flow<List<TaskEntity>> = dao.observeActiveTasks()
    val favorites: Flow<List<TaskEntity>> = dao.observeFavorites()
    val completed: Flow<List<TaskEntity>> = dao.observeCompleted()
    val trash: Flow<List<TaskEntity>> = dao.observeTrash()

    suspend fun save(task: TaskEntity) {
        dao.upsert(task)
        if (task.reminderEnabled && !task.isCompleted && !task.isTrashed && task.reminderEpochMillis != null) {
            ReminderScheduler.schedule(context, task)
        } else {
            ReminderScheduler.cancel(context, task.id)
        }
    }

    suspend fun duplicate(id: String) {
        val original = dao.getById(id) ?: return
        val now = System.currentTimeMillis()
        dao.upsert(
            original.copy(
                id = UUID.randomUUID().toString(),
                title = "\${original.title} (cópia)",
                isCompleted = false,
                completedAt = null,
                isTrashed = false,
                trashedAt = null,
                createdAt = now,
                updatedAt = now,
                reminderEnabled = false,
                reminderEpochMillis = null
            )
        )
    }

    suspend fun setCompleted(id: String, completed: Boolean) {
        val now = System.currentTimeMillis()
        dao.setCompleted(id, completed, if (completed) now else null, now)
        if (completed) ReminderScheduler.cancel(context, id)
    }

    suspend fun setFavorite(id: String, favorite: Boolean) {
        dao.setFavorite(id, favorite, System.currentTimeMillis())
    }

    suspend fun setColor(id: String, colorKey: String) {
        dao.setColor(id, colorKey, System.currentTimeMillis())
    }

    suspend fun moveToTrash(id: String) {
        val now = System.currentTimeMillis()
        dao.setTrashed(id, true, now, now)
        ReminderScheduler.cancel(context, id)
    }

    suspend fun restoreFromTrash(id: String) {
        dao.setTrashed(id, false, null, System.currentTimeMillis())
    }

    suspend fun deletePermanently(id: String) {
        ReminderScheduler.cancel(context, id)
        dao.deletePermanently(id)
    }

    suspend fun emptyTrash() {
        dao.emptyTrash()
    }
}
