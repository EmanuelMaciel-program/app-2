package br.com.agendapro.ai.notifications

import android.app.NotificationManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.app.NotificationCompat
import androidx.work.CoroutineWorker
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import androidx.work.workDataOf
import br.com.agendapro.ai.data.local.AgendaProDatabase
import br.com.agendapro.ai.data.local.TaskEntity
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.util.concurrent.TimeUnit

const val CHANNEL_ID_REMINDERS = "agendapro_reminders"

object ReminderScheduler {
    fun schedule(context: Context, task: TaskEntity) {
        val triggerAt = task.reminderEpochMillis ?: return
        val delay = triggerAt - System.currentTimeMillis()
        if (delay <= 0L) return

        val request = OneTimeWorkRequestBuilder<ReminderWorker>()
            .setInitialDelay(delay, TimeUnit.MILLISECONDS)
            .setInputData(
                workDataOf(
                    "task_id" to task.id,
                    "task_title" to task.title,
                    "task_body" to (task.description.ifBlank { "Lembrete do AgendaPro AI" })
                )
            )
            .addTag("reminder_\${task.id}")
            .build()

        WorkManager.getInstance(context).enqueueUniqueWork(
            "reminder_\${task.id}",
            ExistingWorkPolicy.REPLACE,
            request
        )
    }

    fun cancel(context: Context, taskId: String) {
        WorkManager.getInstance(context).cancelUniqueWork("reminder_\$taskId")
    }
}

class ReminderWorker(
    context: Context,
    params: WorkerParameters
) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val taskId = inputData.getString("task_id") ?: return Result.failure()
        val title = inputData.getString("task_title") ?: return Result.failure()
        val body = inputData.getString("task_body") ?: "Lembrete agendado"

        val manager = applicationContext.getSystemService(NotificationManager::class.java)
        val notification = NotificationCompat.Builder(applicationContext, CHANNEL_ID_REMINDERS)
            .setSmallIcon(android.R.drawable.ic_menu_today)
            .setContentTitle(title)
            .setContentText(body)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .build()

        manager.notify(taskId.hashCode(), notification)
        return Result.success()
    }
}

class BootRescheduleReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED) return
        val pendingResult = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val dao = AgendaProDatabase.getInstance(context).taskDao()
                dao.getPendingReminders(System.currentTimeMillis()).forEach { task ->
                    ReminderScheduler.schedule(context, task)
                }
            } finally {
                pendingResult.finish()
            }
        }
    }
}
