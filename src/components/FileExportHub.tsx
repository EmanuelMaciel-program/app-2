import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  FolderArchive,
  Terminal,
} from 'lucide-react';
import {
  ANDROID_BLUEPRINT_FILES,
  ANDROID_BUILD_COMMANDS,
} from '../data/androidBlueprint';
import {
  downloadSingleFile,
  downloadTermuxScript,
  downloadZipBundle,
} from '../utils/exportFiles';

type ExportTab = 'android' | 'web';

interface ExportEntry {
  path: string;
  title: string;
  group: string;
  description: string;
  content: string;
}

const rawWebModules = import.meta.glob<string>(
  [
    '/index.html',
    '/metadata.json',
    '/package.json',
    '/tsconfig.json',
    '/vite.config.ts',
    '/src/**/*.{ts,tsx,css}',
  ],
  { query: '?raw', import: 'default', eager: true },
);

function getWebGroup(path: string): string {
  if (path.startsWith('src/screens/')) return 'Telas';
  if (path.startsWith('src/components/')) return 'Componentes';
  if (path.startsWith('src/hooks/')) return 'Hooks';
  if (path.startsWith('src/repository/') || path.startsWith('src/notifications/')) {
    return 'Armazenamento & Lembretes';
  }
  if (path.startsWith('src/data/')) return 'Dados & Blueprints';
  if (path.startsWith('src/')) return 'Base & Utilitários';
  return 'Configuração do Projeto';
}

function formatSize(content: string): string {
  const bytes = new Blob([content]).size;
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export function FileExportHub() {
  const [activeTab, setActiveTab] = useState<ExportTab>('android');
  const [expandedPath, setExpandedPath] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [zipLoading, setZipLoading] = useState(false);

  const webFiles = useMemo<ExportEntry[]>(() => {
    return Object.entries(rawWebModules)
      .map(([rawPath, content]) => {
        const cleanPath = rawPath.replace(/^\/+/, '');
        const filename = cleanPath.split('/').pop() || cleanPath;
        return {
          path: cleanPath,
          title: filename,
          group: getWebGroup(cleanPath),
          description: cleanPath,
          content: typeof content === 'string' ? content : '',
        };
      })
      .sort((a, b) => a.path.localeCompare(b.path));
  }, []);

  const currentList: ExportEntry[] = activeTab === 'android' ? ANDROID_BLUEPRINT_FILES : webFiles;

  const groupedFiles = useMemo(() => {
    const map = new Map<string, ExportEntry[]>();
    for (const file of currentList) {
      const existing = map.get(file.group);
      if (existing) existing.push(file);
      else map.set(file.group, [file]);
    }
    return Array.from(map.entries());
  }, [currentList]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleDownloadZip = async () => {
    setZipLoading(true);
    try {
      const folder = activeTab === 'android' ? 'AgendaProAI' : 'agendapro-ai-web';
      const zipName =
        activeTab === 'android' ? 'AgendaProAI-Android.zip' : 'AgendaProAI-Web.zip';
      await downloadZipBundle(currentList, folder, zipName);
    } finally {
      setZipLoading(false);
    }
  };

  const handleDownloadScript = () => {
    const folder = activeTab === 'android' ? 'AgendaProAI' : 'agendapro-ai-web';
    const scriptName =
      activeTab === 'android' ? 'criar_agendapro_termux.sh' : 'criar_agendapro_web_termux.sh';
    downloadTermuxScript(currentList, folder, scriptName);
  };

  return (
    <div className="space-y-5">
      {/* Header & tab selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#ECE8F3] dark:bg-[#231F2E] self-start"
          role="tablist"
          aria-label="Conjunto de arquivos"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'android'}
            onClick={() => {
              setActiveTab('android');
              setExpandedPath(null);
            }}
            className={`min-h-[34px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap tabular-nums ${
              activeTab === 'android'
                ? 'bg-white dark:bg-[#312B40] text-[#17151D] dark:text-white shadow-sm'
                : 'text-[#686472] dark:text-[#A9A5B2] hover:text-[#17151D] dark:hover:text-white'
            }`}
          >
            Android Nativo ({ANDROID_BLUEPRINT_FILES.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'web'}
            onClick={() => {
              setActiveTab('web');
              setExpandedPath(null);
            }}
            className={`min-h-[34px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap tabular-nums ${
              activeTab === 'web'
                ? 'bg-white dark:bg-[#312B40] text-[#17151D] dark:text-white shadow-sm'
                : 'text-[#686472] dark:text-[#A9A5B2] hover:text-[#17151D] dark:hover:text-white'
            }`}
          >
            Código Web ({webFiles.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadScript}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Terminal className="w-3.5 h-3.5" />
            Script Termux (.sh)
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={zipLoading}
            className="min-h-[38px] px-3.5 rounded-xl border border-[#E7E4EE] dark:border-[#363044] text-xs font-medium text-[#17151D] dark:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-60"
          >
            <FolderArchive className="w-3.5 h-3.5" />
            {zipLoading ? 'Gerando ZIP...' : 'Baixar todos (.zip)'}
          </button>
        </div>
      </div>

      {/* Termux instructions */}
      <div className="p-4 rounded-xl bg-[#F6F4FA] dark:bg-[#191622] border border-[#E7E4EE] dark:border-[#2F2A3B] space-y-2">
        <p className="text-xs font-semibold text-[#17151D] dark:text-white">
          Como subir no Codex dentro do Termux
        </p>
        <p className="text-xs text-[#686472] dark:text-[#ABA7B5] leading-relaxed">
          Baixe os arquivos individualmente abaixo, o pacote .zip ou o script .sh. No Termux,
          basta rodar o script dentro da sua pasta de projetos para recriar toda a árvore de pastas automaticamente.
        </p>
        <pre className="p-3 rounded-lg bg-[#17151D] text-[#B99AF5] text-[11px] font-mono overflow-x-auto leading-relaxed">
          <code>{activeTab === 'android' ? ANDROID_BUILD_COMMANDS : 'bash criar_agendapro_web_termux.sh\ncd agendapro-ai-web\nnpm install && npm run build'}</code>
        </pre>
      </div>

      {/* Grouped individual file list */}
      <div className="space-y-5">
        {groupedFiles.map(([groupName, files]) => (
          <div key={groupName} className="space-y-2">
            <div className="flex items-center justify-between pb-1 border-b border-[#E7E4EE] dark:border-[#2F2A3B]">
              <h4 className="text-xs font-semibold text-[#6A3EC0] dark:text-[#B99AF5]">
                {groupName}
              </h4>
              <span className="text-xs text-[#85818E] tabular-nums">
                {files.length} {files.length === 1 ? 'arquivo' : 'arquivos'}
              </span>
            </div>

            <div className="space-y-2">
              {files.map((file) => {
                const isExpanded = expandedPath === file.path;
                const isCopied = copiedKey === file.path;

                return (
                  <div
                    key={file.path}
                    className="rounded-xl border border-[#E7E4EE] dark:border-[#2F2A3B] bg-[#FCFBFE] dark:bg-[#1B1824] overflow-hidden"
                  >
                    <div className="px-3.5 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-mono font-medium text-[#17151D] dark:text-white break-all">
                          {file.path}
                        </p>
                        <p className="text-[11px] text-[#85818E] dark:text-[#9E99AA] mt-0.5 tabular-nums">
                          {activeTab === 'android'
                            ? `${file.description} · ${formatSize(file.content)}`
                            : formatSize(file.content)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedPath(isExpanded ? null : file.path)}
                          className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-[#686472] dark:text-[#ABA7B5] hover:bg-[#EFEBF7] dark:hover:bg-[#2A2536] inline-flex items-center gap-1 transition-colors"
                        >
                          {isExpanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {isExpanded ? 'Ocultar' : 'Ver'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(file.content, file.path)}
                          className="min-h-[34px] px-2.5 rounded-lg text-xs font-medium text-[#686472] dark:text-[#ABA7B5] hover:bg-[#EFEBF7] dark:hover:bg-[#2A2536] inline-flex items-center gap-1 transition-colors"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-green-600" />
                              Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copiar
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadSingleFile(file.path, file.content)}
                          className="min-h-[34px] px-3 rounded-lg bg-[#8252D8]/12 dark:bg-[#B99AF5]/18 text-[#6A3EC0] dark:text-[#E2D4FF] hover:bg-[#8252D8]/20 text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Baixar
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#E7E4EE] dark:border-[#2F2A3B]">
                        <pre className="p-4 bg-[#17151D] text-[#EDEAF4] text-xs font-mono overflow-x-auto leading-relaxed max-h-[360px]">
                          <code>{file.content}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
