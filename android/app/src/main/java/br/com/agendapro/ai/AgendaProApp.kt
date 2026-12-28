package br.com.agendapro.ai

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import br.com.agendapro.ai.data.local.AgendaProDatabase
import br.com.agendapro.ai.data.local.UserPreferences
import br.com.agendapro.ai.data.repository.TaskRepository
import br.com.agendapro.ai.data.repository.HabitRepository
import br.com.agendapro.ai.notifications.CHANNEL_ID_REMINDERS

class AgendaProApp : Application() {
    val database: AgendaProDatabase by lazy { AgendaProDatabase.getInstance(this) }
    val repository: TaskRepository by lazy { TaskRepository(database.taskDao(), this) }
    val habitRepository: HabitRepository by lazy { HabitRepository(database.habitDao()) }
    val preferences: UserPreferences by lazy { UserPreferences(this) }

    override fun onCreate() {
        super.onCreate()
        val manager = getSystemService(NotificationManager::class.java)
        val channel = NotificationChannel(
            CHANNEL_ID_REMINDERS,
            getString(R.string.channel_reminders_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = getString(R.string.channel_reminders_desc)
        }
        manager.createNotificationChannel(channel)
    }
}
