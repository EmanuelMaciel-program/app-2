package br.com.agendapro.ai.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.dataStore by preferencesDataStore(name = "agendapro_prefs")

data class ProfileData(
    val name: String = "Usuário AgendaPro",
    val email: String = "usuario@agendapro.local",
    val isDarkTheme: Boolean = false,
    val notificationsEnabled: Boolean = true
)

class UserPreferences(private val context: Context) {
    private val keyName = stringPreferencesKey("profile_name")
    private val keyEmail = stringPreferencesKey("profile_email")
    private val keyDark = booleanPreferencesKey("dark_theme")
    private val keyNotif = booleanPreferencesKey("notifications_enabled")

    val profileFlow: Flow<ProfileData> = context.dataStore.data.map { prefs ->
        ProfileData(
            name = prefs[keyName] ?: "Usuário AgendaPro",
            email = prefs[keyEmail] ?: "usuario@agendapro.local",
            isDarkTheme = prefs[keyDark] ?: false,
            notificationsEnabled = prefs[keyNotif] ?: true
        )
    }

    suspend fun updateProfile(name: String, email: String) {
        context.dataStore.edit { prefs ->
            prefs[keyName] = name.trim().ifEmpty { "Usuário AgendaPro" }
            prefs[keyEmail] = email.trim()
        }
    }

    suspend fun setDarkTheme(enabled: Boolean) {
        context.dataStore.edit { it[keyDark] = enabled }
    }

    suspend fun setNotificationsEnabled(enabled: Boolean) {
        context.dataStore.edit { it[keyNotif] = enabled }
    }
}
