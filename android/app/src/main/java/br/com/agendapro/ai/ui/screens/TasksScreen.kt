package br.com.agendapro.ai.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import br.com.agendapro.ai.ui.theme.TaskPriority
import br.com.agendapro.ai.ui.theme.TaskSticker
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun TasksScreen(
    tasks: List<TaskEntity>,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    val grouped = tasks.groupBy { it.dueDate }.toSortedMap()
    if (tasks.isEmpty()) {
        EmptyState("Tudo em dia", "As tarefas ativas que você criar serão organizadas aqui.")
        return
    }
    LazyColumn(contentPadding = PaddingValues(20.dp, 12.dp, 20.dp, 28.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        grouped.forEach { (date, list) ->
            item(key = "header_$date") {
                val parsed = runCatching { LocalDate.parse(date) }.getOrNull()
                val label = parsed?.format(DateTimeFormatter.ofPattern("EEEE, d 'de' MMMM", Locale("pt", "BR")))
                    ?.replaceFirstChar { it.uppercase(Locale("pt", "BR")) } ?: date
                Text(label, style = MaterialTheme.typography.titleSmall, color = MaterialTheme.colorScheme.primary, modifier = Modifier.padding(top = 12.dp, bottom = 2.dp))
            }
            items(list, key = { it.id }) { task -> TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit) }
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
    val priority = TaskPriority.fromKey(task.priority)
    Card(
        modifier = Modifier.fillMaxWidth().clickable { onEdit(task) },
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
    ) {
        Row(modifier = Modifier.padding(horizontal = 12.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
            Checkbox(checked = task.isCompleted, onCheckedChange = { onToggleComplete(task) })
            Box(Modifier.padding(start = 4.dp).size(9.dp).clip(CircleShape).background(sticker.color))
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(task.title, style = MaterialTheme.typography.bodyLarge, color = MaterialTheme.colorScheme.onSurface)
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    MetaPill(task.category)
                    MetaPill(priority.label)
                    task.dueTime?.takeIf { it.isNotBlank() }?.let { MetaPill(it) }
                }
            }
            IconButton(onClick = { onToggleFavorite(task) }) {
                Icon(
                    if (task.isFavorite) Icons.Default.Star else Icons.Outlined.StarOutline,
                    contentDescription = if (task.isFavorite) "Remover dos favoritos" else "Adicionar aos favoritos",
                    tint = if (task.isFavorite) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
private fun MetaPill(label: String) {
    Surface(color = MaterialTheme.colorScheme.surfaceVariant, shape = RoundedCornerShape(8.dp)) {
        Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(horizontal = 7.dp, vertical = 4.dp), maxLines = 1)
    }
}

@Composable
fun EmptyState(title: String, message: String) {
    Box(Modifier.fillMaxSize().padding(28.dp), contentAlignment = Alignment.Center) {
        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(title, style = MaterialTheme.typography.titleLarge)
            Text(message, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
    }
}
