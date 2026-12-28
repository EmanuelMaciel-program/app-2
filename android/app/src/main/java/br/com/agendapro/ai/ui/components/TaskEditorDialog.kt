package br.com.agendapro.ai.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.theme.TaskPriority
import br.com.agendapro.ai.ui.theme.TaskSticker
import java.time.LocalDate

@Composable
fun TaskEditorDialog(
    initialTask: TaskEntity?,
    initialDueDate: String? = null,
    onDismiss: () -> Unit,
    onSave: (title: String, desc: String, notes: String, date: String, time: String?, priority: String, color: String, category: String, favorite: Boolean) -> Unit
) {
    var title by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.title ?: "") }
    var description by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.description ?: "") }
    var notes by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.notes ?: "") }
    var dueDate by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.dueDate ?: initialDueDate ?: LocalDate.now().toString()) }
    var dueTime by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.dueTime ?: "") }
    var category by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.category ?: "Pessoal") }
    var colorKey by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.colorKey ?: "PURPLE") }
    var priority by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.priority ?: "MEDIUM") }
    var favorite by remember(initialTask?.id, initialDueDate) { mutableStateOf(initialTask?.isFavorite ?: false) }
    var titleError by remember { mutableStateOf(false) }

    AlertDialog(
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(28.dp),
        title = { Text(if (initialTask == null) "Nova tarefa" else "Editar tarefa") },
        text = {
            Column(Modifier.fillMaxWidth().heightIn(max = 520.dp).verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(title, { title = it; titleError = false }, label = { Text("Título *") }, isError = titleError, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(description, { description = it }, label = { Text("Descrição") }, modifier = Modifier.fillMaxWidth(), minLines = 2, maxLines = 3)
                OutlinedTextField(notes, { notes = it }, label = { Text("Notas") }, modifier = Modifier.fillMaxWidth(), minLines = 2, maxLines = 3)
                OutlinedTextField(dueDate, { dueDate = it }, label = { Text("Data (AAAA-MM-DD)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(dueTime, { dueTime = it }, label = { Text("Horário (HH:mm)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                OutlinedTextField(category, { category = it }, label = { Text("Categoria") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                Text("Prioridade", style = MaterialTheme.typography.labelLarge)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    TaskPriority.entries.forEach { item ->
                        FilterChip(selected = priority == item.key, onClick = { priority = item.key }, label = { Text(item.label) })
                    }
                }
                Text("Cor", style = MaterialTheme.typography.labelLarge)
                Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    TaskSticker.entries.forEach { sticker ->
                        Box(
                            modifier = Modifier.size(if (colorKey == sticker.key) 30.dp else 25.dp).clip(CircleShape)
                                .background(sticker.color).clickable { colorKey = sticker.key },
                            contentAlignment = androidx.compose.ui.Alignment.Center
                        ) {
                            if (colorKey == sticker.key) Text("✓", color = androidx.compose.ui.graphics.Color.White, style = MaterialTheme.typography.labelSmall)
                        }
                    }
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                    Text("Favorita", style = MaterialTheme.typography.bodyMedium)
                    Switch(checked = favorite, onCheckedChange = { favorite = it })
                }
            }
        },
        confirmButton = {
            Button(onClick = {
                if (title.isBlank()) { titleError = true; return@Button }
                onSave(title, description, notes, dueDate, dueTime.ifBlank { null }, priority, colorKey, category, favorite)
            }) { Text("Salvar tarefa") }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancelar") } }
    )
}
