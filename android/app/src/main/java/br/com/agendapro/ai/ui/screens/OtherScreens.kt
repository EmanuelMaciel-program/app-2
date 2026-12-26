package br.com.agendapro.ai.ui.screens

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
