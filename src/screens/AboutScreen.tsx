import { useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Code2,
  Download,
  FileText,
  Shield,
  Smartphone,
  Upload,
} from 'lucide-react';
import { AppSettings } from '../types';
import { AppLogo } from '../components/AppLogo';
import { FileExportHub } from '../components/FileExportHub';
import {
  getNotificationPermission,
  requestNotificationPermission,
} from '../notifications/reminderService';

interface AboutScreenProps {
  settings: AppSettings;
  defaultOpenExports?: boolean;
  onUpdateSettings: (partial: Partial<AppSettings>) => void;
  onExportBackup: () => void;
  onImportBackup: (rawJson: string) => boolean;
}

type LegalPanel = 'privacy' | 'terms' | null;

export function AboutScreen({
  settings,
  defaultOpenExports = true,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
}: AboutScreenProps) {
  const [legalOpen, setLegalOpen] = useState<LegalPanel>(null);
  const [showExports, setShowExports] = useState(defaultOpenExports);
  const [permissionState, setPermissionState] = useState(() => getNotificationPermission());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleToggleGlobalNotifications = async () => {
    const next = !settings.notificationsEnabled;
    onUpdateSettings({ notificationsEnabled: next });
    if (next) {
      const state = await requestNotificationPermission();
      setPermissionState(state);
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportBackup(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Brand identity header */}
      <section className="p-6 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] flex flex-col sm:flex-row sm:items-center gap-5">
        <AppLogo size={68} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display font-bold text-2xl text-[#17151D] dark:text-white">
            AgendaPro AI
          </h2>
          <p className="mt-1 text-sm text-[#686472] dark:text-[#ABA7B5] tabular-nums">
            Versão 1.0.0 · Produtividade e organização pessoal · Armazenamento local
          </p>
          <p className="mt-2 text-sm text-[#4C4856] dark:text-[#C8C4D2] leading-relaxed">
            Organizador pessoal offline-first com planejamento diário, semanal, mensal e anual,
            etiquetas coloridas, favoritos integrados, lixeira recuperável e lembretes locais.
          </p>
        </div>
      </section>

      {/* Complete individual files / ZIP / Termux script download hub */}
      <section
        id="download-hub"
        className="bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-2xl overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setShowExports((prev) => !prev)}
          className="w-full p-5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F7FA] dark:hover:bg-[#262230] transition-colors"
        >
          <div className="flex items-center gap-3">
            <Code2 className="w-5 h-5 text-[#8252D8] dark:text-[#B99AF5]" />
            <div>
              <h3 className="text-sm font-semibold text-[#17151D] dark:text-white">
                Arquivos para download (Termux / Codex)
              </h3>
              <p className="text-xs text-[#85818E] dark:text-[#9E99AA] mt-0.5">
                Baixe cada arquivo individualmente, o pacote .zip ou o script .sh automático.
              </p>
            </div>
          </div>
          {showExports ? (
            <ChevronUp className="w-4 h-4 text-[#85818E]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#85818E]" />
          )}
        </button>

        {showExports && (
          <div className="border-t border-[#E7E4EE] dark:border-[#2F2A3B] p-5">
            <FileExportHub />
          </div>
        )}
      </section>

      {/* Preferences & offline backup */}
      <section className="bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-2xl divide-y divide-[#E7E4EE] dark:divide-[#2F2A3B]">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Bell className="w-5 h-5 text-[#8252D8] dark:text-[#B99AF5] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-[#17151D] dark:text-white">
                Notificações e lembretes locais
              </h3>
              <p className="text-xs text-[#85818E] dark:text-[#9E99AA] mt-0.5">
                {permissionState === 'denied'
                  ? 'Permissão bloqueada no navegador. Os alertas ainda aparecerão dentro do app.'
                  : permissionState === 'granted'
                    ? 'Permissão concedida para notificações no dispositivo e dentro do app.'
                    : 'Ative para receber alertas no horário agendado em cada tarefa.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.notificationsEnabled}
            onClick={handleToggleGlobalNotifications}
            className={`shrink-0 relative w-11 h-6 rounded-full transition-colors ${
              settings.notificationsEnabled ? 'bg-[#8252D8]' : 'bg-[#D5D0DF] dark:bg-[#3A3449]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                settings.notificationsEnabled ? 'translate-x-[22px]' : 'translate-x-[2px]'
              }`}
            />
          </button>
        </div>

        <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-[#17151D] dark:text-white">
              Backup local dos dados
            </h3>
            <p className="text-xs text-[#85818E] dark:text-[#9E99AA] mt-0.5">
              Exporte todas as suas tarefas e preferências em arquivo JSON ou restaure uma cópia salva.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onExportBackup}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#E7E4EE] dark:border-[#363044] text-xs font-medium text-[#17151D] dark:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar JSON
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[38px] px-3.5 rounded-xl border border-[#E7E4EE] dark:border-[#363044] text-xs font-medium text-[#17151D] dark:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              Importar
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
      </section>

      {/* Developer, LGPD Privacy Policy & Terms */}
      <section className="bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-2xl divide-y divide-[#E7E4EE] dark:divide-[#2F2A3B]">
        <div className="p-5 flex items-start gap-3">
          <Smartphone className="w-5 h-5 text-[#85818E] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#17151D] dark:text-white">
              Informações do desenvolvedor e distribuição
            </h3>
            <p className="text-xs text-[#686472] dark:text-[#ABA7B5] leading-relaxed">
              Pacote configurável: br.com.agendapro.ai · Plataforma-alvo inicial: Android 9.0 (API 28) ou superior.
              Versão 1.0.0 preparada para compilação e testes internos; não publicada na Google Play Store.
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setLegalOpen((prev) => (prev === 'privacy' ? null : 'privacy'))}
            className="w-full p-5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F7FA] dark:hover:bg-[#262230] transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-[#17151D] dark:text-white">
              <Shield className="w-5 h-5 text-[#8252D8] dark:text-[#B99AF5]" />
              Política de privacidade (LGPD)
            </span>
            {legalOpen === 'privacy' ? (
              <ChevronUp className="w-4 h-4 text-[#85818E]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#85818E]" />
            )}
          </button>
          {legalOpen === 'privacy' && (
            <div className="px-5 pb-5 text-xs text-[#686472] dark:text-[#ABA7B5] space-y-2 leading-relaxed">
              <p>
                O AgendaPro AI adota armazenamento prioritariamente local. Suas tarefas, observações,
                etiquetas, preferências e dados de perfil permanecem gravados exclusivamente neste
                dispositivo.
              </p>
              <p>
                Nenhum dado pessoal é enviado a servidores externos, comercializado ou compartilhado
                com terceiros. Em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018),
                você pode exportar ou apagar integralmente seus registros a qualquer momento.
              </p>
              <p>
                Permissões de notificação são solicitadas apenas quando você decide ativar lembretes
                locais para suas tarefas.
              </p>
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={() => setLegalOpen((prev) => (prev === 'terms' ? null : 'terms'))}
            className="w-full p-5 flex items-center justify-between gap-3 text-left hover:bg-[#F8F7FA] dark:hover:bg-[#262230] transition-colors"
          >
            <span className="flex items-center gap-3 text-sm font-semibold text-[#17151D] dark:text-white">
              <FileText className="w-5 h-5 text-[#85818E]" />
              Termos de uso
            </span>
            {legalOpen === 'terms' ? (
              <ChevronUp className="w-4 h-4 text-[#85818E]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[#85818E]" />
            )}
          </button>
          {legalOpen === 'terms' && (
            <div className="px-5 pb-5 text-xs text-[#686472] dark:text-[#ABA7B5] space-y-2 leading-relaxed">
              <p>
                O AgendaPro AI é fornecido para fins de organização pessoal e produtividade.
                Recomenda-se manter cópias periódicas de backup utilizando a função Exportar JSON.
              </p>
              <p>
                A limpeza de dados do navegador ou desinstalação do aplicativo remove o armazenamento
                local caso não exista backup externo salvo pelo usuário.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
