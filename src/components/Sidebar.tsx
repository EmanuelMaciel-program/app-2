import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Home,
  Info,
  ListTodo,
  Moon,
  Pencil,
  Plus,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { NavSection, ThemeMode, UserProfile } from '../types';
import { AppLogo } from './AppLogo';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  profile: UserProfile;
  onEditProfile: () => void;
  onQuickCreate: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  counts: {
    pending: number;
    favorites: number;
    completed: number;
    trashed: number;
  };
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Início', icon: Home },
  { id: 'tasks', label: 'Minhas tarefas', icon: ListTodo },
  { id: 'favorites', label: 'Favoritos', icon: Star },
  { id: 'completed', label: 'Tarefas concluídas', icon: CheckCircle2 },
  { id: 'trash', label: 'Lixeira', icon: Trash2 },
  { id: 'about', label: 'Sobre este app', icon: Info },
];

export function UserAvatar({
  profile,
  size = 40,
}: {
  profile: UserProfile;
  size?: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = profile.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AP';

  if (profile.avatarUrl && !imgFailed) {
    return (
      <img
        src={profile.avatarUrl}
        alt={profile.name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="shrink-0 rounded-full object-cover bg-[#ECE8F4] dark:bg-[#2C2738]"
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className="shrink-0 rounded-full bg-[#8252D8] text-white font-display font-semibold flex items-center justify-center select-none"
      style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.36)) }}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function Sidebar({
  activeSection,
  onSelectSection,
  profile,
  onEditProfile,
  onQuickCreate,
  theme,
  onToggleTheme,
  counts,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const getCount = (id: NavSection): number | null => {
    if (id === 'tasks' && counts.pending > 0) return counts.pending;
    if (id === 'favorites' && counts.favorites > 0) return counts.favorites;
    if (id === 'completed' && counts.completed > 0) return counts.completed;
    if (id === 'trash' && counts.trashed > 0) return counts.trashed;
    return null;
  };

  const handleNav = (id: NavSection) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const drawerContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#1D1A25] border-r border-[#E7E4EE] dark:border-[#2E293A]">
      {/* Brand header */}
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 rounded-lg"
        >
          <AppLogo size={34} />
          <span className="font-display font-bold text-[17px] tracking-tight text-[#17151D] dark:text-white whitespace-nowrap">
            AgendaPro AI
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-[#85818E] hover:text-[#17151D] dark:hover:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2A2635] transition-colors"
          aria-label="Fechar menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User profile header (as requested in Navigation Drawer spec) */}
      <div className="mx-3 mb-4 p-3 rounded-xl bg-[#F6F4FA] dark:bg-[#252130]">
        <div className="flex items-center gap-3">
          <UserAvatar profile={profile} size={42} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#17151D] dark:text-white truncate">
              {profile.name}
            </p>
            <p className="text-xs text-[#85818E] dark:text-[#A9A5B2] truncate">
              {profile.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onEditProfile();
          }}
          className="mt-2.5 w-full min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 dark:hover:bg-[#B99AF5]/12 flex items-center justify-center gap-1.5 transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Editar perfil
        </button>
      </div>

      {/* Primary action inspired by Google Drive "+ Novo" */}
      <div className="px-3 mb-4">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onQuickCreate();
          }}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Nova tarefa
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5" aria-label="Menu principal">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const count = getCount(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center justify-between gap-3 transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#8252D8]/12 dark:bg-[#B99AF5]/18 text-[#6A3EC0] dark:text-[#E8DCFF]'
                  : 'text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#272332] hover:text-[#17151D] dark:hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isActive
                      ? 'text-[#8252D8] dark:text-[#B99AF5]'
                      : 'text-[#85818E] dark:text-[#9893A3]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {count !== null && (
                <span
                  className={`text-xs tabular-nums ${
                    isActive
                      ? 'text-[#6A3EC0] dark:text-[#B99AF5] font-semibold'
                      : 'text-[#85818E] dark:text-[#9893A3]'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom utility: Quick download files + Theme toggle */}
      <div className="p-3 mt-2 border-t border-[#E7E4EE] dark:border-[#2E293A] space-y-1">
        <button
          type="button"
          onClick={() => handleNav('about')}
          className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 dark:hover:bg-[#B99AF5]/12 flex items-center gap-3 transition-colors"
        >
          <Download className="w-[16px] h-[16px] shrink-0" />
          <span>Baixar arquivos (Termux)</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#272332] flex items-center justify-between transition-colors"
        >
          <span className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Sun className="w-[18px] h-[18px] text-[#B99AF5]" />
            ) : (
              <Moon className="w-[18px] h-[18px] text-[#85818E]" />
            )}
            <span>{theme === 'dark' ? 'Tema claro' : 'Tema escuro'}</span>
          </span>
          <span className="text-xs text-[#85818E] dark:text-[#9893A3]">
            {theme === 'dark' ? 'Escuro' : 'Claro'}
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {drawerContent}
      </aside>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menu lateral"
        >
          <div
            className="fixed inset-0 bg-[#17151D]/55 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[290px] max-w-[85vw] h-full shadow-xl">
            {drawerContent}
          </aside>
        </div>
      )}
    </>
  );
}
