import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  MoreHorizontal,
  Palette,
  Pencil,
  RotateCcw,
  Star,
  Trash2,
} from 'lucide-react';
import { Task, TaskColor } from '../types';
import { COLOR_STICKERS, COLOR_STICKER_MAP, PRIORITY_MAP } from '../theme/colors';
import { formatDateMedium, getTodayKey } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEdit: (task: Task) => void;
  onDuplicate: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
  onRestore?: (id: string) => void;
  onDeletePermanently?: (id: string) => void;
  showDate?: boolean;
  isTrashView?: boolean;
}

export function TaskRow({
  task,
  onToggleComplete,
  onToggleFavorite,
  onEdit,
  onDuplicate,
  onChangeColor,
  onMoveToTrash,
  onRestore,
  onDeletePermanently,
  showDate = true,
  isTrashView = false,
}: TaskRowProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        setPaletteOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setPaletteOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  const colorToken = COLOR_STICKER_MAP[task.color];
  const priorityMeta = PRIORITY_MAP[task.priority];
  const todayKey = getTodayKey();
  const isOverdue = !task.completed && !task.trashed && task.dueDate < todayKey;

  return (
    <div
      className={`group relative flex items-start gap-3 px-3.5 sm:px-4 py-3.5 bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-xl transition-colors hover:border-[#D4CEE0] dark:hover:border-[#413A52] ${
        task.completed && !isTrashView ? 'opacity-72' : ''
      }`}
    >
      {/* Check button (44px hitbox via negative margins on mobile) */}
      {!isTrashView ? (
        <button
          type="button"
          onClick={() => onToggleComplete(task.id)}
          aria-label={task.completed ? 'Reabrir tarefa' : 'Marcar como concluída'}
          className="mt-0.5 shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            borderColor: task.completed ? colorToken.hex : undefined,
            backgroundColor: task.completed ? colorToken.hex : 'transparent',
          }}
        >
          {task.completed ? (
            <Check className="w-3 h-3 text-white stroke-[3]" />
          ) : (
            <span
              className="w-2 h-2 rounded-full opacity-0 group-hover:opacity-40 transition-opacity"
              style={{ backgroundColor: colorToken.hex }}
            />
          )}
        </button>
      ) : (
        <span
          className="mt-1.5 shrink-0 w-2.5 h-2.5 rounded-full"
          style={{ backgroundColor: colorToken.hex }}
          aria-hidden="true"
        />
      )}

      {/* Main content area — click to edit */}
      <button
        type="button"
        onClick={() => {
          if (!isTrashView) onEdit(task);
        }}
        className={`flex-1 min-w-0 text-left ${isTrashView ? 'cursor-default' : 'cursor-pointer'}`}
      >
        <div className="flex items-start gap-2">
          <p
            className={`text-[15px] font-medium leading-snug break-words ${
              task.completed && !isTrashView
                ? 'line-through text-[#85818E] dark:text-[#9691A1]'
                : 'text-[#17151D] dark:text-white'
            }`}
          >
            {task.title}
          </p>
        </div>

        {task.description && (
          <p className="mt-0.5 text-[13px] text-[#686472] dark:text-[#ABA7B5] line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}

        {/* Clean unboxed metadata separated by typographic dots */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#85818E] dark:text-[#9E99AA]">
          <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: undefined }}>
            <span
              className="w-2 h-2 rounded-sm shrink-0"
              style={{ backgroundColor: colorToken.hex }}
              aria-hidden="true"
            />
            <span className={`${colorToken.textLight} ${colorToken.textDark}`}>
              {colorToken.label}
            </span>
          </span>

          {task.category && (
            <>
              <span aria-hidden="true">·</span>
              <span>{task.category}</span>
            </>
          )}

          {showDate && (
            <>
              <span aria-hidden="true">·</span>
              <span className={`tabular-nums ${isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}`}>
                {isOverdue ? 'Atrasada · ' : ''}
                {formatDateMedium(task.dueDate)}
                {task.dueTime ? ` às ${task.dueTime}` : ''}
              </span>
            </>
          )}

          {!showDate && task.dueTime && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{task.dueTime}</span>
            </>
          )}

          {task.priority !== 'medium' && (
            <>
              <span aria-hidden="true">·</span>
              <span className={`font-medium ${priorityMeta.textClass}`}>
                Prioridade {priorityMeta.label.toLowerCase()}
              </span>
            </>
          )}

          {task.reminderEnabled && !task.completed && !isTrashView && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#6A3EC0] dark:text-[#B99AF5]">
                <Bell className="w-3 h-3" />
                Lembrete{task.reminderTime ? ` ${task.reminderTime}` : ''}
              </span>
            </>
          )}
        </div>
      </button>

      {/* Actions */}
      <div className="shrink-0 flex items-center gap-0.5 -mr-1.5 -mt-1">
        {!isTrashView ? (
          <>
            <button
              type="button"
              onClick={() => onToggleFavorite(task.id)}
              aria-label={task.favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              className={`min-w-[38px] min-h-[38px] sm:min-w-[34px] sm:min-h-[34px] flex items-center justify-center rounded-lg transition-colors ${
                task.favorite
                  ? 'text-[#8252D8] dark:text-[#B99AF5] hover:bg-[#8252D8]/10'
                  : 'text-[#B2AEBC] dark:text-[#666173] hover:text-[#8252D8] dark:hover:text-[#B99AF5] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637]'
              }`}
            >
              <Star className={`w-[17px] h-[17px] ${task.favorite ? 'fill-current' : ''}`} />
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen((prev) => !prev);
                  setPaletteOpen(false);
                }}
                aria-label="Mais opções"
                aria-expanded={menuOpen}
                className="min-w-[38px] min-h-[38px] sm:min-w-[34px] sm:min-h-[34px] flex items-center justify-center rounded-lg text-[#85818E] hover:text-[#17151D] dark:hover:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] transition-colors"
              >
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-full mt-1 z-30 w-52 bg-white dark:bg-[#252130] border border-[#E7E4EE] dark:border-[#363044] rounded-xl shadow-lg py-1.5"
                  role="menu"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(task);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#17151D] dark:text-white hover:bg-[#F4F1FA] dark:hover:bg-[#2F2A3E] flex items-center gap-2.5"
                  >
                    <Pencil className="w-4 h-4 text-[#85818E]" />
                    Editar
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onDuplicate(task.id);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#17151D] dark:text-white hover:bg-[#F4F1FA] dark:hover:bg-[#2F2A3E] flex items-center gap-2.5"
                  >
                    <Copy className="w-4 h-4 text-[#85818E]" />
                    Duplicar
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => setPaletteOpen((prev) => !prev)}
                    className="w-full px-3.5 py-2 text-left text-sm text-[#17151D] dark:text-white hover:bg-[#F4F1FA] dark:hover:bg-[#2F2A3E] flex items-center gap-2.5"
                  >
                    <Palette className="w-4 h-4 text-[#85818E]" />
                    Alterar cor
                  </button>

                  {paletteOpen && (
                    <div className="px-3.5 py-2 border-y border-[#E7E4EE] dark:border-[#363044] my-1 flex flex-wrap gap-2">
                      {COLOR_STICKERS.map((token) => (
                        <button
                          key={token.id}
                          type="button"
                          title={token.label}
                          aria-label={`Cor ${token.label}`}
                          onClick={() => {
                            onChangeColor(task.id, token.id);
                            setMenuOpen(false);
                            setPaletteOpen(false);
                          }}
                          className={`w-6 h-6 rounded-md flex items-center justify-center transition-transform hover:scale-110 ${
                            task.color === token.id ? 'ring-2 ring-offset-1 ring-offset-white dark:ring-offset-[#252130]' : ''
                          }`}
                          style={{ backgroundColor: token.hex }}
                        >
                          {task.color === token.id && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="my-1 border-t border-[#E7E4EE] dark:border-[#363044]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onMoveToTrash(task.id);
                    }}
                    className="w-full px-3.5 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-2.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    Mover para lixeira
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-1">
            {onRestore && (
              <button
                type="button"
                onClick={() => onRestore(task.id)}
                className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar
              </button>
            )}
            {onDeletePermanently && (
              <button
                type="button"
                onClick={() => onDeletePermanently(task.id)}
                aria-label="Excluir permanentemente"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
