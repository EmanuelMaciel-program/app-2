import type { AndroidBlueprintFile } from '../androidBlueprint';

export const ANDROID_UI_FILES: AndroidBlueprintFile[] = [
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/theme/AgendaProTheme.kt',
    title: 'AgendaProTheme.kt',
    group: 'Interface Compose',
    description: 'Tema claro e escuro Material 3 com a paleta oficial do AgendaPro AI.',
    content: `package br.com.agendapro.ai.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val BrandBlack = Color(0xFF17151D)
val BrandWhite = Color(0xFFFFFFFF)
val BrandPurple = Color(0xFF8252D8)
val BrandLavender = Color(0xFFB99AF5)
val BrandGray = Color(0xFF85818E)

private val DarkPalette = darkColorScheme(
    primary = BrandLavender,
    onPrimary = BrandBlack,
    secondary = BrandPurple,
    background = BrandBlack,
    surface = Color(0xFF201D28),
    onBackground = BrandWhite,
    onSurface = BrandWhite,
    onSurfaceVariant = Color(0xFFB8B3C4),
    outline = Color(0xFF312C3D)
)

private val LightPalette = lightColorScheme(
    primary = BrandPurple,
    onPrimary = BrandWhite,
    secondary = BrandLavender,
    background = Color(0xFFF8F7FA),
    surface = BrandWhite,
    onBackground = BrandBlack,
    onSurface = BrandBlack,
    onSurfaceVariant = BrandGray,
    outline = Color(0xFFE7E4EE)
)

@Composable
fun AgendaProTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkPalette else LightPalette,
        content = content
    )
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/theme/TaskStickers.kt',
    title: 'TaskStickers.kt',
    group: 'Interface Compose',
    description: 'Sistema das 8 etiquetas coloridas (adesivos) e níveis de prioridade.',
    content: `package br.com.agendapro.ai.ui.theme

import androidx.compose.ui.graphics.Color

enum class TaskSticker(val key: String, val label: String, val color: Color) {
    PURPLE("PURPLE", "Roxo", Color(0xFF8252D8)),
    BLUE("BLUE", "Azul", Color(0xFF2563EB)),
    GREEN("GREEN", "Verde", Color(0xFF16A34A)),
    YELLOW("YELLOW", "Amarelo", Color(0xFFCA8A04)),
    ORANGE("ORANGE", "Laranja", Color(0xFFEA580C)),
    RED("RED", "Vermelho", Color(0xFFDC2626)),
    PINK("PINK", "Rosa", Color(0xFFDB2777)),
    GRAY("GRAY", "Cinza", Color(0xFF85818E));

    companion object {
        fun fromKey(key: String): TaskSticker =
            entries.firstOrNull { it.key.equals(key, ignoreCase = true) } ?: PURPLE
    }
}

enum class TaskPriority(val key: String, val label: String) {
    LOW("LOW", "Baixa"),
    MEDIUM("MEDIUM", "Média"),
    HIGH("HIGH", "Alta"),
    URGENT("URGENT", "Urgente");

    companion object {
        fun fromKey(key: String): TaskPriority =
            entries.firstOrNull { it.key.equals(key, ignoreCase = true) } ?: MEDIUM
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/viewmodel/AgendaViewModel.kt',
    title: 'AgendaViewModel.kt',
    group: 'Interface Compose',
    description: 'ViewModel MVVM expondo estado reativo único com StateFlow e ações CRUD.',
    content: `package br.com.agendapro.ai.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.data.local.UserPreferences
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
    val profileName: String = "Usuário AgendaPro",
    val profileEmail: String = "usuario@agendapro.local",
    val isDarkTheme: Boolean = false,
    val notificationsEnabled: Boolean = true
) {
    private val todayIso: String get() = LocalDate.now().toString()
    val todayTasks: List<TaskEntity> get() = activeTasks.filter { it.dueDate == todayIso }
    val pendingCount: Int get() = activeTasks.count { !it.isCompleted }
    val completedCount: Int get() = completed.size
}

class AgendaViewModel(
    private val repository: TaskRepository,
    private val preferences: UserPreferences
) : ViewModel() {

    val uiState: StateFlow<AgendaUiState> = combine(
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
    fun toggleTheme() = viewModelScope.launch { preferences.setDarkTheme(!uiState.value.isDarkTheme) }
    fun updateProfile(name: String, email: String) = viewModelScope.launch { preferences.updateProfile(name, email) }
}

class AgendaViewModelFactory(
    private val repository: TaskRepository,
    private val preferences: UserPreferences
) : ViewModelProvider.Factory {
    @Suppress("UNCHECKED_CAST")
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        return AgendaViewModel(repository, preferences) as T
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/navigation/AgendaProNav.kt',
    title: 'AgendaProNav.kt',
    group: 'Interface Compose',
    description: 'Gaveta lateral (Navigation Drawer) com os 6 itens principais e FAB (+).',
    content: `package br.com.agendapro.ai.ui.navigation

import androidx.compose.foundation.layout.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.components.TaskEditorDialog
import br.com.agendapro.ai.ui.screens.*
import br.com.agendapro.ai.ui.viewmodel.AgendaUiState
import br.com.agendapro.ai.ui.viewmodel.AgendaViewModel
import kotlinx.coroutines.launch

enum class DrawerDest(val label: String) {
    HOME("Início"),
    TASKS("Minhas tarefas"),
    FAVORITES("Favoritos"),
    COMPLETED("Tarefas concluídas"),
    TRASH("Lixeira"),
    ABOUT("Sobre este app")
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AgendaProNav(
    uiState: AgendaUiState,
    viewModel: AgendaViewModel
) {
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    var current by remember { mutableStateOf(DrawerDest.HOME) }
    var editorOpen by remember { mutableStateOf(false) }
    var editingTask by remember { mutableStateOf<TaskEntity?>(null) }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Column(Modifier.padding(16.dp)) {
                    Text(uiState.profileName, style = MaterialTheme.typography.titleMedium)
                    Text(uiState.profileEmail, style = MaterialTheme.typography.bodySmall)
                }
                HorizontalDivider()
                Spacer(Modifier.height(8.dp))
                DrawerDest.entries.forEach { dest ->
                    NavigationDrawerItem(
                        label = { Text(dest.label) },
                        selected = current == dest,
                        onClick = {
                            current = dest
                            scope.launch { drawerState.close() }
                        },
                        icon = {
                            val icon = when (dest) {
                                DrawerDest.HOME -> Icons.Default.Home
                                DrawerDest.TASKS -> Icons.Default.Checklist
                                DrawerDest.FAVORITES -> Icons.Default.Star
                                DrawerDest.COMPLETED -> Icons.Default.CheckCircle
                                DrawerDest.TRASH -> Icons.Default.Delete
                                DrawerDest.ABOUT -> Icons.Default.Info
                            }
                            Icon(icon, contentDescription = null)
                        },
                        modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                    )
                }
            }
        }
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text(current.label) },
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, contentDescription = "Abrir menu")
                        }
                    },
                    actions = {
                        IconButton(onClick = { viewModel.toggleTheme() }) {
                            Icon(
                                if (uiState.isDarkTheme) Icons.Default.LightMode else Icons.Default.DarkMode,
                                contentDescription = "Alternar tema"
                            )
                        }
                    }
                )
            },
            floatingActionButton = {
                if (current != DrawerDest.TRASH && current != DrawerDest.ABOUT) {
                    FloatingActionButton(onClick = {
                        editingTask = null
                        editorOpen = true
                    }) {
                        Icon(Icons.Default.Add, contentDescription = "Adicionar tarefa")
                    }
                }
            }
        ) { padding ->
            Box(Modifier.padding(padding).fillMaxSize()) {
                when (current) {
                    DrawerDest.HOME -> DashboardScreen(
                        uiState = uiState,
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; editorOpen = true }
                    )
                    DrawerDest.TASKS -> TasksScreen(
                        tasks = uiState.activeTasks.filter { !it.isCompleted },
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; editorOpen = true }
                    )
                    DrawerDest.FAVORITES -> SimpleTaskListScreen(
                        tasks = uiState.favorites,
                        emptyMessage = "Nenhuma tarefa favorita.",
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; editorOpen = true }
                    )
                    DrawerDest.COMPLETED -> SimpleTaskListScreen(
                        tasks = uiState.completed,
                        emptyMessage = "Nenhuma tarefa concluída.",
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; editorOpen = true }
                    )
                    DrawerDest.TRASH -> TrashScreen(
                        tasks = uiState.trash,
                        onRestore = viewModel::restore,
                        onDeletePermanently = viewModel::deletePermanently,
                        onEmptyTrash = viewModel::emptyTrash
                    )
                    DrawerDest.ABOUT -> AboutScreen()
                }
            }
        }
    }

    if (editorOpen) {
        TaskEditorDialog(
            initialTask = editingTask,
            onDismiss = { editorOpen = false },
            onSave = { title, desc, notes, date, time, priority, color, category, favorite ->
                viewModel.saveTask(
                    id = editingTask?.id,
                    title = title,
                    description = desc,
                    notes = notes,
                    dueDate = date,
                    dueTime = time,
                    priority = priority,
                    colorKey = color,
                    category = category,
                    favorite = favorite,
                    reminderEnabled = editingTask?.reminderEnabled ?: false,
                    reminderEpochMillis = editingTask?.reminderEpochMillis
                )
                editorOpen = false
            }
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/components/TaskEditorDialog.kt',
    title: 'TaskEditorDialog.kt',
    group: 'Interface Compose',
    description: 'Diálogo de criação e edição de tarefas com validação de título e etiquetas coloridas.',
    content: `package br.com.agendapro.ai.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.theme.TaskSticker
import java.time.LocalDate

@Composable
fun TaskEditorDialog(
    initialTask: TaskEntity?,
    onDismiss: () -> Unit,
    onSave: (
        title: String,
        desc: String,
        notes: String,
        date: String,
        time: String?,
        priority: String,
        color: String,
        category: String,
        favorite: Boolean
    ) -> Unit
) {
    var title by remember { mutableStateOf(initialTask?.title ?: "") }
    var description by remember { mutableStateOf(initialTask?.description ?: "") }
    var notes by remember { mutableStateOf(initialTask?.notes ?: "") }
    var dueDate by remember { mutableStateOf(initialTask?.dueDate ?: LocalDate.now().toString()) }
    var dueTime by remember { mutableStateOf(initialTask?.dueTime ?: "") }
    var category by remember { mutableStateOf(initialTask?.category ?: "Pessoal") }
    var colorKey by remember { mutableStateOf(initialTask?.colorKey ?: "PURPLE") }
    var priority by remember { mutableStateOf(initialTask?.priority ?: "MEDIUM") }
    var favorite by remember { mutableStateOf(initialTask?.isFavorite ?: false) }
    var titleError by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(if (initialTask == null) "Nova tarefa" else "Editar tarefa") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = title,
                    onValueChange = { title = it; titleError = false },
                    label = { Text("Título *") },
                    isError = titleError,
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("Descrição") },
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = dueDate,
                    onValueChange = { dueDate = it },
                    label = { Text("Data (AAAA-MM-DD)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = dueTime,
                    onValueChange = { dueTime = it },
                    label = { Text("Horário (HH:mm)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = category,
                    onValueChange = { category = it },
                    label = { Text("Categoria") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    TaskSticker.entries.forEach { sticker ->
                        Box(
                            modifier = Modifier
                                .size(if (colorKey == sticker.key) 28.dp else 22.dp)
                                .clip(CircleShape)
                                .background(sticker.color)
                                .clickable { colorKey = sticker.key }
                        )
                    }
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                if (title.isBlank()) {
                    titleError = true
                    return@Button
                }
                onSave(title, description, notes, dueDate, dueTime.ifBlank { null }, priority, colorKey, category, favorite)
            }) {
                Text("Salvar")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text("Cancelar") }
        }
    )
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/screens/DashboardScreen.kt',
    title: 'DashboardScreen.kt',
    group: 'Interface Compose',
    description: 'Tela inicial com saudação, métricas rápidas e lista leve com LazyColumn.',
    content: `package br.com.agendapro.ai.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.viewmodel.AgendaUiState
import java.time.LocalDate

@Composable
fun DashboardScreen(
    uiState: AgendaUiState,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Olá, \${uiState.profileName}", style = MaterialTheme.typography.headlineSmall)
            Text(LocalDate.now().toString(), style = MaterialTheme.typography.bodySmall)
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                OutlinedCard(Modifier.weight(1f)) {
                    Column(Modifier.padding(14.dp)) {
                        Text("Pendentes", style = MaterialTheme.typography.labelMedium)
                        Text("\${uiState.pendingCount}", style = MaterialTheme.typography.headlineMedium)
                    }
                }
                OutlinedCard(Modifier.weight(1f)) {
                    Column(Modifier.padding(14.dp)) {
                        Text("Concluídas", style = MaterialTheme.typography.labelMedium)
                        Text("\${uiState.completedCount}", style = MaterialTheme.typography.headlineMedium)
                    }
                }
            }
        }
        item {
            Text("Tarefas de hoje", style = MaterialTheme.typography.titleMedium)
        }
        items(uiState.todayTasks, key = { it.id }) { task ->
            TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/screens/TasksScreen.kt',
    title: 'TasksScreen.kt',
    group: 'Interface Compose',
    description: 'Lista cronológica agrupada por data e componente reutilizável TaskCardItem.',
    content: `package br.com.agendapro.ai.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.outlined.StarOutline
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.theme.TaskSticker

@Composable
fun TasksScreen(
    tasks: List<TaskEntity>,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    val grouped = tasks.groupBy { it.dueDate }.toSortedMap()

    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        grouped.forEach { (date, list) ->
            item(key = "header_\$date") {
                Text(date, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary)
            }
            items(list, key = { it.id }) { task ->
                TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit)
            }
        }
    }
}

@Composable
fun TaskCardItem(
    task: TaskEntity,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    val sticker = TaskSticker.fromKey(task.colorKey)
    OutlinedCard(
        modifier = Modifier.fillMaxWidth().clickable { onEdit(task) }
    ) {
        Row(
            modifier = Modifier.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Checkbox(checked = task.isCompleted, onCheckedChange = { onToggleComplete(task) })
            Box(Modifier.size(10.dp).clip(CircleShape).background(sticker.color))
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Text(task.title, style = MaterialTheme.typography.bodyLarge)
                val meta = buildString {
                    append(sticker.label)
                    append(" · ")
                    append(task.category)
                    if (!task.dueTime.isNullOrBlank()) append(" · \${task.dueTime}")
                }
                Text(meta, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
            IconButton(onClick = { onToggleFavorite(task) }) {
                Icon(
                    if (task.isFavorite) Icons.Default.Star else Icons.Outlined.StarOutline,
                    contentDescription = "Favorito",
                    tint = if (task.isFavorite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/br/com/agendapro/ai/ui/screens/OtherScreens.kt',
    title: 'OtherScreens.kt',
    group: 'Interface Compose',
    description: 'Telas de Favoritos, Concluídas, Lixeira e Sobre este app (LGPD).',
    content: `package br.com.agendapro.ai.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity

@Composable
fun SimpleTaskListScreen(
    tasks: List<TaskEntity>,
    emptyMessage: String,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    if (tasks.isEmpty()) {
        Box(Modifier.fillMaxSize().padding(24.dp)) {
            Text(emptyMessage, style = MaterialTheme.typography.bodyMedium)
        }
        return
    }
    LazyColumn(
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        items(tasks, key = { it.id }) { task ->
            TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit)
        }
    }
}

@Composable
fun TrashScreen(
    tasks: List<TaskEntity>,
    onRestore: (String) -> Unit,
    onDeletePermanently: (String) -> Unit,
    onEmptyTrash: () -> Unit
) {
    Column(Modifier.fillMaxSize().padding(16.dp)) {
        if (tasks.isNotEmpty()) {
            TextButton(onClick = onEmptyTrash) { Text("Esvaziar lixeira") }
        }
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(tasks, key = { it.id }) { task ->
                OutlinedCard(Modifier.fillMaxWidth()) {
                    Row(Modifier.padding(12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(task.title, modifier = Modifier.weight(1f))
                        TextButton(onClick = { onRestore(task.id) }) { Text("Restaurar") }
                        TextButton(onClick = { onDeletePermanently(task.id) }) { Text("Excluir") }
                    }
                }
            }
        }
    }
}

@Composable
fun AboutScreen() {
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("AgendaPro AI", style = MaterialTheme.typography.headlineSmall)
        Text("Versão 1.0.0 · Android 9.0 (API 28)+", style = MaterialTheme.typography.bodySmall)
        Text("Armazenamento 100% local via Room Database, em conformidade com a LGPD.")
        Text("Pacote: br.com.agendapro.ai")
    }
}
`,
  },
];
