import type { AndroidBlueprintFile } from '../androidBlueprint';

export const ANDROID_CONFIG_FILES: AndroidBlueprintFile[] = [
  {
    path: 'settings.gradle.kts',
    title: 'settings.gradle.kts',
    group: 'Configuração Gradle',
    description: 'Configuração raiz do projeto AgendaPro AI e repositórios.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "AgendaProAI"
include(":app")
`,
  },
  {
    path: 'build.gradle.kts',
    title: 'build.gradle.kts (raiz)',
    group: 'Configuração Gradle',
    description: 'Declaração dos plugins AGP, Kotlin, KSP e Compose.',
    content: `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("com.google.devtools.ksp") version "2.0.21-1.0.27" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}
`,
  },
  {
    path: 'gradle.properties',
    title: 'gradle.properties',
    group: 'Configuração Gradle',
    description: 'Flags AndroidX, uso eficiente de memória e build otimizado.',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
  },
  {
    path: 'app/build.gradle.kts',
    title: 'app/build.gradle.kts',
    group: 'Configuração Gradle',
    description: 'API 28+ (Android 9.0), Compose Material 3, Room, DataStore, WorkManager e R8.',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "br.com.agendapro.ai"
    compileSdk = 35

    defaultConfig {
        applicationId = "br.com.agendapro.ai"
        minSdk = 28
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            isMinifyEnabled = false
        }
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
        isCoreLibraryDesugaringEnabled = false
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2024.12.01"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.activity:activity-compose:1.9.3")
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-runtime-compose:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.navigation:navigation-compose:2.8.4")

    // Room Database (offline-first)
    implementation("androidx.room:room-runtime:2.6.1")
    implementation("androidx.room:room-ktx:2.6.1")
    ksp("androidx.room:room-compiler:2.6.1")

    // Preferências leves (perfil e tema)
    implementation("androidx.datastore:datastore-preferences:1.1.1")

    // WorkManager para lembretes locais resilientes
    implementation("androidx.work:work-runtime-ktx:2.10.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    debugImplementation("androidx.compose.ui:ui-tooling")
    testImplementation("junit:junit:4.13.2")
}
`,
  },
  {
    path: 'app/proguard-rules.pro',
    title: 'app/proguard-rules.pro',
    group: 'Configuração Gradle',
    description: 'Regras R8/ProGuard preservando entidades Room e serialização.',
    content: `# Preserva entidades e DAOs do Room
-keep class * extends androidx.room.RoomDatabase
-keep @androidx.room.Entity class *
-dontwarn androidx.room.paging.**

# Preserva WorkManager Worker
-keep class br.com.agendapro.ai.notifications.ReminderWorker {
    public <init>(android.content.Context, androidx.work.WorkerParameters);
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    title: 'AndroidManifest.xml',
    group: 'Recursos & Manifest',
    description: 'Permissões mínimas (notificações e boot para reagendar lembretes).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />

    <application
        android:name=".AgendaProApp"
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.AgendaProAI">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <receiver
            android:name=".notifications.BootRescheduleReceiver"
            android:enabled="true"
            android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>
    </application>
</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    title: 'res/values/strings.xml',
    group: 'Recursos & Manifest',
    description: 'Textos base do aplicativo em português do Brasil.',
    content: `<resources>
    <string name="app_name">AgendaPro AI</string>
    <string name="channel_reminders_name">Lembretes de tarefas</string>
    <string name="channel_reminders_desc">Notificações locais agendadas pelo usuário</string>
</resources>
`,
  },
  {
    path: 'app/src/main/res/values/themes.xml',
    title: 'res/values/themes.xml',
    group: 'Recursos & Manifest',
    description: 'Tema inicial leve para inicialização rápida sem tela branca.',
    content: `<resources>
    <style name="Theme.AgendaProAI" parent="android:Theme.Material.Light.NoActionBar">
        <item name="android:windowBackground">#F8F7FA</item>
    </style>
</resources>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    title: 'ic_launcher_background.xml',
    group: 'Recursos & Manifest',
    description: 'Fundo sólido escuro oficial (#17151D) do ícone adaptativo.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#17151D"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    title: 'ic_launcher_foreground.xml',
    group: 'Recursos & Manifest',
    description: 'Vetor minimalista: pasta roxa com folha de papel e lápis escrevendo.',
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Aba traseira da pasta -->
    <path
        android:fillColor="#6A3EC0"
        android:pathData="M24,37c0,-3.3 2.7,-6 6,-6h15l5,6h28c3.3,0 6,2.7 6,6v30c0,3.3 -2.7,6 -6,6H30c-3.3,0 -6,-2.7 -6,-6V37z" />
    <!-- Folha de papel -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M35,28h31l7,7v25H35V28z" />
    <path
        android:fillColor="#B99AF5"
        android:pathData="M66,28v7h7L66,28z" />
    <!-- Frente da pasta -->
    <path
        android:fillColor="#8252D8"
        android:pathData="M24,48c0,-3.3 2.7,-6 6,-6h16l5,5h27c3.3,0 6,2.7 6,6v20c0,3.3 -2.7,6 -6,6H30c-3.3,0 -6,-2.7 -6,-6V48z" />
    <!-- Traço escrito -->
    <path
        android:fillColor="#17151D"
        android:pathData="M42,67h22c1.1,0 2,0.9 2,2s-0.9,2 -2,2H42c-1.1,0 -2,-0.9 -2,-2S40.9,67 42,67z" />
    <!-- Lápis diagonal -->
    <path
        android:fillColor="#B99AF5"
        android:pathData="M48,63L69,42l6,6L54,69l-8,2L48,63z" />
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M48,63l6,6l-8,2L48,63z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    title: 'ic_launcher.xml',
    group: 'Recursos & Manifest',
    description: 'Declaração do ícone adaptativo para Android 8.0+.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'README.md',
    title: 'README.md (Instruções Codex / Termux)',
    group: 'Documentação',
    description: 'Guia rápido de estrutura, compilação APK/AAB e uso no Termux com Codex.',
    content: `# AgendaPro AI (Android Nativo)

Projeto Android nativo em Kotlin + Jetpack Compose + Material Design 3 + Room Database + DataStore + WorkManager.

## Requisitos
- Android 9.0 (API 28) ou superior
- JDK 17
- Android SDK 35

## Como montar no Termux
1. Execute o script baixado:
   \`\`\`bash
   bash criar_agendapro_termux.sh
   cd AgendaProAI
   \`\`\`
2. Abra a pasta no Codex para evoluir telas, testes instrumentados ou adicionar o Gradle Wrapper.

## Como compilar no Android Studio ou CLI
\`\`\`bash
# Gerar APK de debug
./gradlew assembleDebug

# Gerar Android App Bundle (AAB) para Google Play Store
./gradlew bundleRelease

# Testes unitários e lint
./gradlew testDebugUnitTest lintDebug
\`\`\`
`,
  },
];
