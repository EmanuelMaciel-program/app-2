package br.com.agendapro.ai

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import br.com.agendapro.ai.ui.navigation.AgendaProNav
import br.com.agendapro.ai.ui.theme.AgendaProTheme
import br.com.agendapro.ai.ui.viewmodel.AgendaViewModel
import br.com.agendapro.ai.ui.viewmodel.AgendaViewModelFactory

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        val app = application as AgendaProApp
        setContent {
            val viewModel: AgendaViewModel = viewModel(
                factory = AgendaViewModelFactory(app.repository, app.habitRepository, app.preferences)
            )
            val uiState by viewModel.uiState.collectAsStateWithLifecycle()

            AgendaProTheme(darkTheme = uiState.isDarkTheme) {
                AgendaProNav(
                    uiState = uiState,
                    viewModel = viewModel
                )
            }
        }
    }
}
