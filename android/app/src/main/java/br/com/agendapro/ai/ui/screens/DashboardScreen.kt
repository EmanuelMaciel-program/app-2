package br.com.agendapro.ai.ui.screens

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
