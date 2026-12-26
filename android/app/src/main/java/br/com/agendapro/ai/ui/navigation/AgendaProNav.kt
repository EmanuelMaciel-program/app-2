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
