package br.com.agendapro.ai.ui.components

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
