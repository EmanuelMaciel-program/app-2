package br.com.agendapro.ai.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import br.com.agendapro.ai.data.local.HabitEntity
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.data.local.UserPreferences
import br.com.agendapro.ai.data.repository.HabitRepository
import br.com.agendapro.ai.data.repository.TaskRepository
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.time.LocalDate
import java.util.UUID

data class AgendaUiState(
    val activeTasks: List<TaskEntity> = emptyList(),
    val favorites: List<TaskEntity> = emptyList(),
    val completed: List<TaskEntity> = emptyList(),
    val trash: List<TaskEntity> = emptyList(),
    val habits: List<HabitEntity> = emptyList(),
    val profileName: String = "Usuário AgendaPro",
    val profileEmail: String = "usuario@agendapro.local",
    val isDarkTheme: Boolean = true,
    val notificationsEnabled: Boolean = true
) {
    private val todayIso: String get() = LocalDate.now().toString()
    val todayTasks: List<TaskEntity> get() = activeTasks.filter { it.dueDate == todayIso }
    val pendingCount: Int get() = activeTasks.count { !it.isCompleted }
    val completedCount: Int get() = completed.size
    val todayCompletedCount: Int get() = todayTasks.count { it.isCompleted }
    val todayPendingCount: Int get() = todayTasks.count { !it.isCompleted }
}

class AgendaViewModel(
    private val repository: TaskRepository,
    private val habitRepository: HabitRepository,
    private val preferences: UserPreferences
) : ViewModel() {

    private val taskAndProfileState = combine(
        repository.activeTasks,
        repository.favorites,
        repository.completed,
        repository.trash,
        preferences.profileFlow
    ) { active, favs, done, trash, profile ->
        AgendaUiState(
            activeTasks = active,
            favorites = favs,
            completed = done,
            trash = trash,
            profileName = profile.name,
            profileEmail = profile.email,
            isDarkTheme = profile.isDarkTheme,
            notificationsEnabled = profile.notificationsEnabled
        )
    }

    val uiState: StateFlow<AgendaUiState> = combine(taskAndProfileState, habitRepository.habits) { state, habits ->
        state.copy(habits = habits)
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5_000),
        initialValue = AgendaUiState()
    )

    fun saveTask(
        id: String? = null,
        title: String,
        description: String,
        notes: String,
        dueDate: String,
        dueTime: String?,
        priority: String,
        colorKey: String,
        category: String,
        favorite: Boolean,
        reminderEnabled: Boolean,
        reminderEpochMillis: Long?
    ) {
        val cleanTitle = title.trim()
        if (cleanTitle.isEmpty()) return
        val now = System.currentTimeMillis()
        viewModelScope.launch {
            repository.save(
                TaskEntity(
                    id = id ?: UUID.randomUUID().toString(),
                    title = cleanTitle,
                    description = description.trim(),
                    notes = notes.trim(),
                    createdAt = now,
                    updatedAt = now,
                    dueDate = dueDate.ifBlank { LocalDate.now().toString() },
                    dueTime = dueTime?.takeIf { it.isNotBlank() },
                    priority = priority,
                    colorKey = colorKey,
                    category = category.ifBlank { "Pessoal" },
                    isFavorite = favorite,
                    reminderEnabled = reminderEnabled,
                    reminderEpochMillis = reminderEpochMillis
                )
            )
        }
    }

    fun toggleComplete(task: TaskEntity) = viewModelScope.launch {
        repository.setCompleted(task.id, !task.isCompleted)
    }

    fun toggleFavorite(task: TaskEntity) = viewModelScope.launch {
        repository.setFavorite(task.id, !task.isFavorite)
    }

    fun duplicate(id: String) = viewModelScope.launch { repository.duplicate(id) }
    fun changeColor(id: String, key: String) = viewModelScope.launch { repository.setColor(id, key) }
    fun moveToTrash(id: String) = viewModelScope.launch { repository.moveToTrash(id) }
    fun restore(id: String) = viewModelScope.launch { repository.restoreFromTrash(id) }
    fun deletePermanently(id: String) = viewModelScope.launch { repository.deletePermanently(id) }
    fun emptyTrash() = viewModelScope.launch { repository.emptyTrash() }
    fun addHabit(name: String) = viewModelScope.launch { habitRepository.add(name) }
    fun toggleHabit(habit: HabitEntity) = viewModelScope.launch { habitRepository.toggleToday(habit) }
    fun deleteHabit(id: String) = viewModelScope.launch { habitRepository.delete(id) }
    fun toggleTheme() = viewModelScope.launch { preferences.setDarkTheme(!uiState.value.isDarkTheme) }
    fun setNotifications(enabled: Boolean) = viewModelScope.launch { preferences.setNotificationsEnabled(enabled) }
    fun updateProfile(name: String, email: String) = viewModelScope.launch { preferences.updateProfile(name, email) }
}

class AgendaViewModelFactory(
    private val repository: TaskRepository,
    private val habitRepository: HabitRepository,
    private val preferences: UserPreferences
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return AgendaViewModel(repository, habitRepository, preferences) as T
    }
}
