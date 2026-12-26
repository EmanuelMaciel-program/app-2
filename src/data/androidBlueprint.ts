import { ANDROID_CONFIG_FILES } from './android/configFiles';
import { ANDROID_DATA_FILES } from './android/dataAndNotifications';
import { ANDROID_UI_FILES } from './android/uiFiles';

export interface AndroidBlueprintFile {
  path: string;
  title: string;
  group: string;
  description: string;
  content: string;
}

export const ANDROID_BLUEPRINT_FILES: AndroidBlueprintFile[] = [
  ...ANDROID_CONFIG_FILES,
  ...ANDROID_DATA_FILES,
  ...ANDROID_UI_FILES,
];

export const ANDROID_BUILD_COMMANDS = `# Dentro do Termux após baixar e rodar o script:
bash criar_agendapro_termux.sh
cd AgendaProAI

# Compilar APK de debug e Android App Bundle (AAB) com Gradle Wrapper:
./gradlew assembleDebug
./gradlew bundleRelease
./gradlew testDebugUnitTest lintDebug`;
