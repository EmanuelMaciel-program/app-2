import { Menu, Moon, Search, Sun } from 'lucide-react';
import { NavSection, ThemeMode } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  showSearch: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Início',
  tasks: 'Minhas tarefas',
  favorites: 'Favoritos',
  completed: 'Tarefas concluídas',
  trash: 'Lixeira',
  about: 'Sobre este app',
};

export function TopBar({
  activeSection,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  showSearch,
  theme,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-[60px] bg-[#F8F7FA]/92 dark:bg-[#17151D]/92 backdrop-blur-md border-b border-[#E7E4EE] dark:border-[#2E293A] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#17151D] dark:text-white hover:bg-[#ECE8F4] dark:hover:bg-[#272332] transition-colors"
          aria-label="Abrir menu lateral"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="font-display font-semibold text-base sm:text-lg text-[#17151D] dark:text-white truncate whitespace-nowrap">
          {SECTION_TITLES[activeSection]}
        </h1>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showSearch && (
          <div className="relative hidden sm:flex items-center w-[240px] md:w-[290px]">
            <Search className="w-4 h-4 text-[#85818E] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar tarefas..."
              aria-label="Buscar tarefas"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-white dark:bg-[#221F2B] border border-[#E7E4EE] dark:border-[#312C3D] text-sm text-[#17151D] dark:text-white placeholder:text-[#85818E] focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none transition-colors"
            />
          </div>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#ECE8F4] dark:hover:bg-[#272332] transition-colors"
          aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>
    </header>
  );
}
