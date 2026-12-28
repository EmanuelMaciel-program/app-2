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

const nativeKotlinSources = import.meta.glob<string>('/android/app/src/main/java/**/*.kt', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const blueprintFiles = [...ANDROID_CONFIG_FILES, ...ANDROID_DATA_FILES, ...ANDROID_UI_FILES];
const synchronizedBlueprint = blueprintFiles.map((file) => {
  const nativePath = `/android/${file.path}`;
  const source = nativeKotlinSources[nativePath];
  return source === undefined ? file : { ...file, content: source };
});

const representedPaths = new Set(
  synchronizedBlueprint.map((file) => `/android/${file.path}`),
);
const additionalNativeSources: AndroidBlueprintFile[] = Object.entries(nativeKotlinSources)
  .filter(([path]) => !representedPaths.has(path))
  .map(([path, content]) => {
    const relativePath = path.replace(/^\/android\//, '');
    const filename = relativePath.split('/').pop() ?? relativePath;
    return {
      path: relativePath.replace(/^android\//, ''),
      title: filename,
      group: 'Código nativo Android',
      description: `Fonte Kotlin sincronizado com ${relativePath}.`,
      content,
    };
  });

export const ANDROID_BLUEPRINT_FILES: AndroidBlueprintFile[] = [
  ...synchronizedBlueprint,
  ...additionalNativeSources,
];

export const ANDROID_BUILD_COMMANDS = `# Dentro do Termux após baixar e rodar o script:
bash criar_agendapro_termux.sh
cd AgendaProAI

# Compilar APK de debug e Android App Bundle (AAB) com Gradle Wrapper:
./gradlew assembleDebug
./gradlew bundleRelease
./gradlew testDebugUnitTest lintDebug`;
