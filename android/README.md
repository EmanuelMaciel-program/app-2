# AgendaPro AI (Android Nativo)

Projeto Android nativo em Kotlin + Jetpack Compose + Material Design 3 + Room Database + DataStore + WorkManager.

## Requisitos
- Android 9.0 (API 28) ou superior
- JDK 17
- Android SDK 35

## Como montar no Termux
1. Execute o script baixado:
   ```bash
   bash criar_agendapro_termux.sh
   cd AgendaProAI
   ```
2. Abra a pasta no Codex para evoluir telas, testes instrumentados ou adicionar o Gradle Wrapper.

## Como compilar no Android Studio ou CLI
```bash
# Gerar APK de debug
./gradlew assembleDebug

# Gerar Android App Bundle (AAB) para Google Play Store
./gradlew bundleRelease

# Testes unitários e lint
./gradlew testDebugUnitTest lintDebug
```
