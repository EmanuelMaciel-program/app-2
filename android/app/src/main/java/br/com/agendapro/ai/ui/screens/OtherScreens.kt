package br.com.agendapro.ai.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ChevronLeft
import androidx.compose.material.icons.filled.ChevronRight
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import br.com.agendapro.ai.data.local.HabitEntity
import br.com.agendapro.ai.data.local.TaskEntity
import br.com.agendapro.ai.ui.theme.SuccessGreen
import br.com.agendapro.ai.ui.viewmodel.AgendaUiState
import java.time.Instant
import java.time.LocalDate
import java.time.YearMonth
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun SimpleTaskListScreen(
    tasks: List<TaskEntity>,
    emptyMessage: String,
    onToggleComplete: (TaskEntity) -> Unit,
    onToggleFavorite: (TaskEntity) -> Unit,
    onEdit: (TaskEntity) -> Unit
) {
    if (tasks.isEmpty()) EmptyState("Nada por aqui", emptyMessage)
    else LazyColumn(contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        items(tasks, key = { it.id }) { task -> TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit) }
    }
}

@Composable
fun TrashScreen(tasks: List<TaskEntity>, onRestore: (String) -> Unit, onDeletePermanently: (String) -> Unit, onEmptyTrash: () -> Unit) {
    Column(Modifier.fillMaxSize().padding(horizontal = 20.dp)) {
        if (tasks.isNotEmpty()) TextButton(onClick = onEmptyTrash) { Text("Esvaziar lixeira") }
        if (tasks.isEmpty()) EmptyState("Lixeira vazia", "Tarefas removidas aparecerão aqui.")
        else LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            items(tasks, key = { it.id }) { task ->
                Card(shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                    Column(Modifier.fillMaxWidth().padding(14.dp)) {
                        Text(task.title, style = MaterialTheme.typography.titleSmall)
                        Row(horizontalArrangement = Arrangement.End, modifier = Modifier.fillMaxWidth()) {
                            TextButton(onClick = { onRestore(task.id) }) { Text("Restaurar") }
                            TextButton(onClick = { onDeletePermanently(task.id) }) { Text("Excluir") }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CalendarScreen(tasks: List<TaskEntity>, onToggleComplete: (TaskEntity) -> Unit, onToggleFavorite: (TaskEntity) -> Unit, onEdit: (TaskEntity) -> Unit, onCreateForDate: (String) -> Unit) {
    var selectedDate by remember { mutableStateOf(LocalDate.now()) }
    var month by remember { mutableStateOf(YearMonth.now()) }
    var weekMode by remember { mutableStateOf(false) }
    val taskCounts = remember(tasks) { tasks.groupingBy { it.dueDate }.eachCount() }

    LazyColumn(contentPadding = PaddingValues(horizontal = 18.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                        IconButton(onClick = { month = month.minusMonths(1); selectedDate = month.atDay(minOf(selectedDate.dayOfMonth, month.lengthOfMonth())) }) { Icon(Icons.Default.ChevronLeft, "Mês anterior") }
                        Text(month.atDay(1).format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale("pt", "BR"))).replaceFirstChar { it.uppercase(Locale("pt", "BR")) }, style = MaterialTheme.typography.titleMedium)
                        IconButton(onClick = { month = month.plusMonths(1); selectedDate = month.atDay(minOf(selectedDate.dayOfMonth, month.lengthOfMonth())) }) { Icon(Icons.Default.ChevronRight, "Próximo mês") }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        FilterChip(selected = !weekMode, onClick = { weekMode = false }, label = { Text("Mês") })
                        FilterChip(selected = weekMode, onClick = { weekMode = true }, label = { Text("Semana") })
                        Spacer(Modifier.weight(1f))
                        TextButton(onClick = { selectedDate = LocalDate.now(); month = YearMonth.now() }) { Text("Hoje") }
                    }
                    val weekdays = listOf("S", "T", "Q", "Q", "S", "S", "D")
                    Row(Modifier.fillMaxWidth()) { weekdays.forEach { Text(it, modifier = Modifier.weight(1f), style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant) } }
                    if (weekMode) {
                        val monday = selectedDate.minusDays((selectedDate.dayOfWeek.value - 1).toLong())
                        Row(Modifier.fillMaxWidth()) {
                            (0..6).forEach { offset -> CalendarDay(monday.plusDays(offset.toLong()), selectedDate, taskCounts, { selectedDate = it }, Modifier.weight(1f), true) }
                        }
                    } else {
                        val first = month.atDay(1)
                        val start = first.minusDays((first.dayOfWeek.value - 1).toLong())
                        (0..5).forEach { week ->
                            Row(Modifier.fillMaxWidth()) {
                                (0..6).forEach { day ->
                                    val date = start.plusDays((week * 7 + day).toLong())
                                    CalendarDay(date, selectedDate, taskCounts, { selectedDate = it; month = YearMonth.from(it) }, Modifier.weight(1f), date.month == month.month)
                                }
                            }
                        }
                    }
                }
            }
        }
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text(selectedDate.format(DateTimeFormatter.ofPattern("EEEE, d 'de' MMMM", Locale("pt", "BR"))).replaceFirstChar { it.uppercase(Locale("pt", "BR")) }, style = MaterialTheme.typography.titleMedium)
                    Text("${taskCounts[selectedDate.toString()] ?: 0} tarefas", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                FilledTonalButton(onClick = { onCreateForDate(selectedDate.toString()) }) { Icon(Icons.Default.Add, null); Spacer(Modifier.width(4.dp)); Text("Tarefa") }
            }
        }
        val dayTasks = tasks.filter { it.dueDate == selectedDate.toString() }
        if (dayTasks.isEmpty()) item { Text("Nenhuma tarefa nesta data.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.padding(vertical = 8.dp)) }
        else items(dayTasks, key = { it.id }) { task -> TaskCardItem(task, onToggleComplete, onToggleFavorite, onEdit) }
    }
}

@Composable
private fun CalendarDay(date: LocalDate, selected: LocalDate, taskCounts: Map<String, Int>, onSelect: (LocalDate) -> Unit, modifier: Modifier = Modifier, inMonth: Boolean = true) {
    val isSelected = date == selected
    Column(modifier.padding(vertical = 2.dp).clip(RoundedCornerShape(12.dp)).background(if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.surface).clickable { onSelect(date) }.padding(vertical = 7.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text(date.dayOfMonth.toString(), color = if (isSelected) MaterialTheme.colorScheme.onPrimary else if (inMonth) MaterialTheme.colorScheme.onSurface else MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = .45f), style = MaterialTheme.typography.labelMedium)
        Box(Modifier.padding(top = 3.dp).size(4.dp).clip(CircleShape).background(if ((taskCounts[date.toString()] ?: 0) > 0) if (isSelected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.primary else androidx.compose.ui.graphics.Color.Transparent))
    }
}

@Composable
fun StatisticsScreen(tasks: List<TaskEntity>, completed: List<TaskEntity>) {
    val today = LocalDate.now()
    val week = (6 downTo 0).map { today.minusDays(it.toLong()) }
    val zone = ZoneId.systemDefault()
    val maxCount = maxOf(1, week.maxOf { day -> completed.count { it.completedAt?.let { Instant.ofEpochMilli(it).atZone(zone).toLocalDate() == day } == true } })
    val rate = if (tasks.isEmpty()) 0 else completed.size * 100 / (tasks.size + completed.size)
    LazyColumn(contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                StatTile("Total", (tasks.size + completed.size).toString(), Modifier.weight(1f))
                StatTile("Pendentes", tasks.count { !it.isCompleted }.toString(), Modifier.weight(1f))
                StatTile("Concluídas", completed.size.toString(), Modifier.weight(1f))
            }
        }
        item {
            Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Text("Conclusões na semana", style = MaterialTheme.typography.titleMedium)
                    week.forEach { day ->
                        val count = completed.count { it.completedAt?.let { time -> Instant.ofEpochMilli(time).atZone(zone).toLocalDate() == day } == true }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text(day.format(DateTimeFormatter.ofPattern("EEE", Locale("pt", "BR"))).replaceFirstChar { it.uppercase(Locale("pt", "BR")) }, modifier = Modifier.width(34.dp), style = MaterialTheme.typography.labelSmall)
                            LinearProgressIndicator(progress = { count.toFloat() / maxCount }, modifier = Modifier.weight(1f).height(8.dp), strokeCap = androidx.compose.ui.graphics.StrokeCap.Round)
                            Text(count.toString(), modifier = Modifier.width(20.dp), style = MaterialTheme.typography.labelMedium)
                        }
                    }
                }
            }
        }
        item {
            Card(shape = RoundedCornerShape(22.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Column(Modifier.fillMaxWidth().padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Visão geral", style = MaterialTheme.typography.titleMedium)
                    Text("${completed.size} tarefas concluídas de ${tasks.size + completed.size} registradas.", color = MaterialTheme.colorScheme.onSurfaceVariant)
                    LinearProgressIndicator(progress = { rate / 100f }, modifier = Modifier.fillMaxWidth().height(8.dp), strokeCap = androidx.compose.ui.graphics.StrokeCap.Round)
                    Text("$rate% de conclusão", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.primary)
                }
            }
        }
    }
}

@Composable
private fun StatTile(label: String, value: String, modifier: Modifier = Modifier) {
    Card(modifier, shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
        Column(Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Text(value, style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.primary)
        }
    }
}

@Composable
fun HabitsScreen(habits: List<HabitEntity>, onAdd: (String) -> Unit, onToggle: (HabitEntity) -> Unit, onDelete: (String) -> Unit) {
    var showAdd by remember { mutableStateOf(false) }
    var name by remember { mutableStateOf("") }
    val today = LocalDate.now().toString()
    LazyColumn(contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("Pequenos passos, grandes mudanças.", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    Text("${habits.count { it.lastCompletedDate == today }} de ${habits.size} feitos hoje", style = MaterialTheme.typography.titleMedium)
                }
                FilledTonalIconButton(onClick = { showAdd = true }) { Icon(Icons.Default.Add, "Adicionar hábito") }
            }
        }
        if (habits.isEmpty()) item { EmptyState("Comece um hábito", "Crie sua primeira rotina e acompanhe a sequência dia após dia.") }
        items(habits, key = { it.id }) { habit ->
            val done = habit.lastCompletedDate == today
            Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
                Row(Modifier.fillMaxWidth().clickable { onToggle(habit) }.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = done, onCheckedChange = { onToggle(habit) })
                    Column(Modifier.weight(1f).padding(start = 8.dp)) {
                        Text(habit.name, style = MaterialTheme.typography.titleSmall)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Default.LocalFireDepartment, null, tint = if (habit.currentStreak > 0) WarningAmberColor() else MaterialTheme.colorScheme.onSurfaceVariant, modifier = Modifier.size(16.dp))
                            Text(" ${habit.currentStreak} dias seguidos", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                        }
                    }
                    IconButton(onClick = { onDelete(habit.id) }) { Icon(Icons.Default.DeleteOutline, "Excluir hábito", tint = MaterialTheme.colorScheme.onSurfaceVariant) }
                }
            }
        }
    }
    if (showAdd) {
        AlertDialog(
            onDismissRequest = { showAdd = false; name = "" },
            title = { Text("Novo hábito") },
            text = { OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Nome do hábito") }, singleLine = true) },
            confirmButton = { Button(onClick = { onAdd(name); name = ""; showAdd = false }, enabled = name.isNotBlank()) { Text("Criar") } },
            dismissButton = { TextButton(onClick = { showAdd = false; name = "" }) { Text("Cancelar") } }
        )
    }
}

@Composable
private fun WarningAmberColor() = androidx.compose.ui.graphics.Color(0xFFFFC66D)

@Composable
fun ProfileScreen(uiState: AgendaUiState, onUpdateProfile: (String, String) -> Unit, onToggleTheme: () -> Unit, onSetNotifications: (Boolean) -> Unit, onAbout: () -> Unit) {
    var editing by remember { mutableStateOf(false) }
    var name by remember(uiState.profileName) { mutableStateOf(uiState.profileName) }
    var email by remember(uiState.profileEmail) { mutableStateOf(uiState.profileEmail) }
    Column(Modifier.fillMaxSize().padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Box(Modifier.size(56.dp).clip(CircleShape).background(MaterialTheme.colorScheme.primary), contentAlignment = Alignment.Center) {
                    Text(uiState.profileName.take(1).uppercase(), style = MaterialTheme.typography.titleLarge, color = MaterialTheme.colorScheme.onPrimary)
                }
                Column(Modifier.weight(1f)) {
                    Text(uiState.profileName, style = MaterialTheme.typography.titleMedium)
                    Text(uiState.profileEmail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
                IconButton(onClick = { editing = true }) { Icon(Icons.Default.Edit, "Editar perfil") }
            }
        }
        Card(shape = RoundedCornerShape(20.dp), colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)) {
            Column {
                SettingToggle("Tema escuro", "Grafite e roxo", uiState.isDarkTheme, onToggleTheme)
                HorizontalDivider(color = MaterialTheme.colorScheme.outline.copy(alpha = .5f))
                SettingToggle("Notificações", "Lembretes locais", uiState.notificationsEnabled, { onSetNotifications(!uiState.notificationsEnabled) })
            }
        }
        OutlinedButton(onClick = onAbout, modifier = Modifier.fillMaxWidth()) { Text("Sobre o AgendaPro AI") }
    }
    if (editing) AlertDialog(
        onDismissRequest = { editing = false },
        title = { Text("Editar perfil") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(name, { name = it }, label = { Text("Nome") }, singleLine = true)
                OutlinedTextField(email, { email = it }, label = { Text("E-mail") }, singleLine = true)
            }
        },
        confirmButton = { Button(onClick = { onUpdateProfile(name, email); editing = false }) { Text("Salvar") } },
        dismissButton = { TextButton(onClick = { editing = false }) { Text("Cancelar") } }
    )
}

@Composable
private fun SettingToggle(title: String, detail: String, checked: Boolean, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().clickable(onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleSmall)
            Text(detail, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        Switch(checked = checked, onCheckedChange = { onClick() })
    }
}

@Composable
fun AboutScreen() {
    Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("AgendaPro AI", style = MaterialTheme.typography.headlineSmall)
        Text("Versão 1.0.0 · Android 9.0 (API 28)+", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text("Produtividade com dados armazenados localmente no dispositivo.")
        Text("Pacote: br.com.agendapro.ai", style = MaterialTheme.typography.bodySmall)
    }
}
