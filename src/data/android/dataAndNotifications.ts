import type { AndroidBlueprintFile } from '../androidBlueprint';

export const ANDROID_DATA_FILES: AndroidBlueprintFile[] = [
  {
    path: 'app/src/main/java/br/com/agendapro/ai/AgendaProApp.kt',
    title: 'AgendaProApp.kt',
    group: 'Dados & Notificações',
    description: 'Classe Application com inicialização lazy do Room, DataStore e canal de notificações.',
    content: `package br.com.agendapro.ai

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import br.com.agendapro.ai.data.local.AgendaProDatabase
import br.com.agendapro.ai.data.local.UserPreferences
import br.com.agendapro.ai.data.repository.TaskRepository
import br.com.agendapro.ai.notifications.CHANNEL_ID_REMINDERS

class AgendaProApp : Application() {
    val database: AgendaProDatabase by lazy { AgendaProDatabase.getInstance(this) }
    val repository: TaskRepository by lazy { TaskRepository(database.taskDao(), this) }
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
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/MainActivity.kt',
    title: 'MainActivity.kt',
    group: 'Dados & Notificações',
    description: 'Ponto de entrada Compose com suporte a tema claro/escuro e edge-to-edge.',
    content: `package br.com.agendapro.ai

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import br.com.agendapro.ai.ui.navigation.AgendaProNav
import br.com.agendapro.ai.ui.theme.AgendaProTheme
import br.com.agendapro.ai.ui.viewmodel.AgendaViewModel
import br.com.agendapro.ai.ui.viewmodel.AgendaViewModelFactory

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as AgendaProApp
        setContent {
            val viewModel: AgendaViewModel = viewModel(
                factory = AgendaViewModelFactory(app.repository, app.preferences)
            )
            val uiState by viewModel.uiState.collectAsState()

            AgendaProTheme(darkTheme = uiState.isDarkTheme) {
                AgendaProNav(
                    uiState = uiState,
                    viewModel = viewModel
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/data/local/TaskEntity.kt',
    title: 'TaskEntity.kt',
    group: 'Dados & Notificações',
    description: 'Tabela Room indexada por data, lixeira e favorito para baixo consumo de RAM.',
    content: `package br.com.agendapro.ai.data.local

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
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/data/local/TaskDao.kt',
    title: 'TaskDao.kt',
    group: 'Dados & Notificações',
    description: 'Consultas reativas com Flow executadas fora da Main Thread.',
    content: `package br.com.agendapro.ai.data.local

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
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/data/local/AgendaProDatabase.kt',
    title: 'AgendaProDatabase.kt',
    group: 'Dados & Notificações',
    description: 'Singleton thread-safe Room com WAL para desempenho em smartphones de entrada.',
    content: `package br.com.agendapro.ai.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [TaskEntity::class],
    version = 1,
    exportSchema = false
)
abstract class AgendaProDatabase : RoomDatabase() {
    abstract fun taskDao(): TaskDao

    companion object {
        @Volatile
        private var INSTANCE: AgendaProDatabase? = null

        fun getInstance(context: Context): AgendaProDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AgendaProDatabase::class.java,
                    "agendapro_ai.db"
                )
                    .setJournalMode(JournalMode.WRITE_AHEAD_LOGGING)
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/data/local/UserPreferences.kt',
    title: 'UserPreferences.kt',
    group: 'Dados & Notificações',
    description: 'DataStore Preferences para perfil do usuário, tema claro/escuro e notificações.',
    content: `package br.com.agendapro.ai.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "agendapro_prefs")

data class ProfileData(
    val name: String = "Usuário AgendaPro",
    val email: String = "usuario@agendapro.local",
    val isDarkTheme: Boolean = false,
    val notificationsEnabled: Boolean = true
)

class UserPreferences(private val context: Context) {
    private val keyName = stringPreferencesKey("profile_name")
    private val keyEmail = stringPreferencesKey("profile_email")
    private val keyDark = booleanPreferencesKey("dark_theme")
    private val keyNotif = booleanPreferencesKey("notifications_enabled")

    val profileFlow: Flow<ProfileData> = context.dataStore.data.map { prefs ->
        ProfileData(
            name = prefs[keyName] ?: "Usuário AgendaPro",
            email = prefs[keyEmail] ?: "usuario@agendapro.local",
            isDarkTheme = prefs[keyDark] ?: false,
            notificationsEnabled = prefs[keyNotif] ?: true
        )
    }

    suspend fun updateProfile(name: String, email: String) {
        context.dataStore.edit { prefs ->
            prefs[keyName] = name.trim().ifEmpty { "Usuário AgendaPro" }
            prefs[keyEmail] = email.trim()
        }
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        context.dataStore.edit { it[keyDark] = enabled }
    }

    suspend fun setNotificationsEnabled(enabled: Boolean) {
        context.dataStore.edit { it[keyNotif] = enabled }
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/data/repository/TaskRepository.kt',
    title: 'TaskRepository.kt',
    group: 'Dados & Notificações',
    description: 'Camada intermediária entre Room DAO, lembretes locais e ViewModel.',
    content: `package br.com.agendapro.ai.data.repository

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
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/notifications/ReminderScheduler.kt',
    title: 'ReminderScheduler.kt',
    group: 'Dados & Notificações',
    description: 'Agendador WorkManager + BootRescheduleReceiver compatível com Android 9.0–15.',
    content: `package br.com.agendapro.ai.notifications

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
`,
  },
];
