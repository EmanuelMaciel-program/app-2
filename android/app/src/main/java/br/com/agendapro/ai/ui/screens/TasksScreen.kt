package br.com.agendapro.ai.ui.screens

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
