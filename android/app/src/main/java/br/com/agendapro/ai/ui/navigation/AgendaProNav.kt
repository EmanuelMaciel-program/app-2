package br.com.agendapro.ai.ui.navigation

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
import java.time.LocalDate

private enum class Destination(val label: String) {
    HOME("Início"), TASKS("Tarefas"), CALENDAR("Calendário"), HABITS("Hábitos"), PROFILE("Perfil"),
    STATS("Estatísticas"), FAVORITES("Favoritos"), COMPLETED("Concluídas"), TRASH("Lixeira"), ABOUT("Sobre")
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AgendaProNav(uiState: AgendaUiState, viewModel: AgendaViewModel) {
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    var current by remember { mutableStateOf(Destination.HOME) }
    var editorOpen by remember { mutableStateOf(false) }
    var editingTask by remember { mutableStateOf<TaskEntity?>(null) }
    var draftDate by remember { mutableStateOf<String?>(null) }

    val primaryDestinations = listOf(Destination.HOME, Destination.TASKS, Destination.CALENDAR, Destination.HABITS, Destination.PROFILE)
    val moreDestinations = listOf(Destination.STATS, Destination.FAVORITES, Destination.COMPLETED, Destination.TRASH, Destination.ABOUT)

    fun createTask(date: String? = null) {
        editingTask = null
        draftDate = date ?: LocalDate.now().toString()
        editorOpen = true
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Column(Modifier.fillMaxWidth().padding(20.dp)) {
                    Text("AgendaPro AI", style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
                    Spacer(Modifier.height(8.dp))
                    Text(uiState.profileName, style = MaterialTheme.typography.titleSmall)
                    Text(uiState.profileEmail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                HorizontalDivider()
                moreDestinations.forEach { destination ->
                    NavigationDrawerItem(
                        label = { Text(destination.label) },
                        selected = current == destination,
                        onClick = { current = destination; scope.launch { drawerState.close() } },
                        icon = { Icon(destinationIcon(destination), contentDescription = null) },
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 2.dp)
                    )
                }
            }
        }
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text(if (current == Destination.HOME) "AgendaPro" else current.label) },
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) { Icon(Icons.Default.Menu, "Abrir menu") }
                    },
                    actions = {
                        IconButton(onClick = { viewModel.toggleTheme() }) {
                            Icon(if (uiState.isDarkTheme) Icons.Default.LightMode else Icons.Default.DarkMode, "Alternar tema")
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.background)
                )
            },
            bottomBar = {
                NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                    primaryDestinations.forEach { destination ->
                        NavigationBarItem(
                            selected = current == destination,
                            onClick = { current = destination },
                            icon = { Icon(destinationIcon(destination), contentDescription = null) },
                            label = { Text(destination.label) },
                            alwaysShowLabel = true
                        )
                    }
                }
            },
            floatingActionButton = {
                if (current == Destination.HOME || current == Destination.TASKS) {
                    FloatingActionButton(onClick = { createTask() }, containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary) {
                        Icon(Icons.Default.Add, "Adicionar tarefa")
                    }
                }
            }
        ) { padding ->
            Box(Modifier.padding(padding).fillMaxSize()) {
                when (current) {
                    Destination.HOME -> DashboardScreen(
                        uiState = uiState,
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; draftDate = null; editorOpen = true },
                        onOpenStats = { current = Destination.STATS }
                    )
                    Destination.TASKS -> TasksScreen(
                        tasks = uiState.activeTasks.filter { !it.isCompleted },
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; draftDate = null; editorOpen = true }
                    )
                    Destination.CALENDAR -> CalendarScreen(
                        tasks = uiState.activeTasks,
                        onToggleComplete = viewModel::toggleComplete,
                        onToggleFavorite = viewModel::toggleFavorite,
                        onEdit = { editingTask = it; draftDate = null; editorOpen = true },
                        onCreateForDate = ::createTask
                    )
                    Destination.HABITS -> HabitsScreen(uiState.habits, viewModel::addHabit, viewModel::toggleHabit, viewModel::deleteHabit)
                    Destination.PROFILE -> ProfileScreen(uiState, viewModel::updateProfile, viewModel::toggleTheme, viewModel::setNotifications) { current = Destination.ABOUT }
                    Destination.STATS -> StatisticsScreen(uiState.activeTasks.filter { !it.isCompleted }, uiState.completed)
                    Destination.FAVORITES -> SimpleTaskListScreen(uiState.favorites, "Nenhuma tarefa favorita ainda.", viewModel::toggleComplete, viewModel::toggleFavorite) { editingTask = it; draftDate = null; editorOpen = true }
                    Destination.COMPLETED -> SimpleTaskListScreen(uiState.completed, "As tarefas concluídas aparecerão aqui.", viewModel::toggleComplete, viewModel::toggleFavorite) { editingTask = it; draftDate = null; editorOpen = true }
                    Destination.TRASH -> TrashScreen(uiState.trash, viewModel::restore, viewModel::deletePermanently, viewModel::emptyTrash)
                    Destination.ABOUT -> AboutScreen()
                }
            }
        }
    }

    if (editorOpen) {
        TaskEditorDialog(
            initialTask = editingTask,
            initialDueDate = draftDate,
            onDismiss = { editorOpen = false; draftDate = null },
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
                draftDate = null
            }
        )
    }
}

private fun destinationIcon(destination: Destination) = when (destination) {
    Destination.HOME -> Icons.Default.Home
    Destination.TASKS -> Icons.Default.Checklist
    Destination.CALENDAR -> Icons.Default.CalendarMonth
    Destination.HABITS -> Icons.Default.SelfImprovement
    Destination.PROFILE -> Icons.Default.Person
    Destination.STATS -> Icons.Default.Insights
    Destination.FAVORITES -> Icons.Default.Star
    Destination.COMPLETED -> Icons.Default.CheckCircle
    Destination.TRASH -> Icons.Default.DeleteOutline
    Destination.ABOUT -> Icons.Default.Info
}
