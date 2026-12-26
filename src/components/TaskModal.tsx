import { useEffect, useRef, useState } from 'react';
import { Bell, Copy, Star, Trash2, X } from 'lucide-react';
import { Task, TaskColor, TaskInput, TaskPriority } from '../types';
import { DEFAULT_CATEGORIES, PRIORITIES } from '../theme/colors';
import { ColorStickerPicker } from './ColorStickerPicker';
import { getTodayKey } from '../utils/dateUtils';
import { requestNotificationPermission } from '../notifications/reminderService';

interface TaskModalProps {
  open: boolean;
  editingTask: Task | null;
  initialDate?: string;
  defaultColor?: TaskColor;
  defaultPriority?: TaskPriority;
  defaultCategory?: string;
  categories: string[];
  onClose: () => void;
  onSave: (input: TaskInput, existingId?: string) => void;
  onDuplicate?: (id: string) => void;
  onMoveToTrash?: (id: string) => void;
}

export function TaskModal({
  open,
  editingTask,
  initialDate,
  defaultColor = 'purple',
  defaultPriority = 'medium',
  defaultCategory = 'Pessoal',
  categories,
  onClose,
  onSave,
  onDuplicate,
  onMoveToTrash,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState(getTodayKey());
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [color, setColor] = useState<TaskColor>(defaultColor);
  const [category, setCategory] = useState(defaultCategory);
  const [customCategory, setCustomCategory] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderDate, setReminderDate] = useState(getTodayKey());
  const [reminderTime, setReminderTime] = useState('09:00');
  const [error, setError] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setNotes(editingTask.notes);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime);
      setPriority(editingTask.priority);
      setColor(editingTask.color);
      setCategory(editingTask.category || 'Pessoal');
      setCustomCategory('');
      setFavorite(editingTask.favorite);
      setReminderEnabled(editingTask.reminderEnabled);
      setReminderDate(editingTask.reminderDate || editingTask.dueDate);
      setReminderTime(editingTask.reminderTime || editingTask.dueTime || '09:00');
    } else {
      const targetDate = initialDate || getTodayKey();
      setTitle('');
      setDescription('');
      setNotes('');
      setDueDate(targetDate);
      setDueTime('');
      setPriority(defaultPriority);
      setColor(defaultColor);
      setCategory(defaultCategory);
      setCustomCategory('');
      setFavorite(false);
      setReminderEnabled(false);
      setReminderDate(targetDate);
      setReminderTime('09:00');
    }
    setError('');
    const timer = window.setTimeout(() => titleInputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open, editingTask, initialDate, defaultColor, defaultPriority, defaultCategory]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  const mergedCategories = Array.from(new Set([...DEFAULT_CATEGORIES, ...categories]));

  const handleToggleReminder = async () => {
    const next = !reminderEnabled;
    setReminderEnabled(next);
    if (next) {
      if (!reminderDate) setReminderDate(dueDate);
      if (!reminderTime) setReminderTime(dueTime || '09:00');
      await requestNotificationPermission();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Digite um título para salvar a tarefa.');
      titleInputRef.current?.focus();
      return;
    }

    const finalCategory = customCategory.trim() || category || 'Pessoal';
    onSave(
      {
        title: cleanTitle,
        description,
        notes,
        dueDate: dueDate || getTodayKey(),
        dueTime,
        priority,
        color,
        category: finalCategory,
        favorite,
        reminderEnabled,
        reminderDate: reminderEnabled ? reminderDate || dueDate : '',
        reminderTime: reminderEnabled ? reminderTime || dueTime || '09:00' : '',
      },
      editingTask?.id,
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div
        className="fixed inset-0 bg-[#17151D]/55 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full sm:max-w-xl max-h-[92vh] flex flex-col bg-white dark:bg-[#201D28] rounded-t-3xl sm:rounded-2xl border border-[#E7E4EE] dark:border-[#332E40] shadow-2xl overflow-hidden">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#D7D2E2] dark:bg-[#3F3A4D]" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-3 sm:pt-5 pb-3.5 border-b border-[#E7E4EE] dark:border-[#2F2A3B]">
          <h2
            id="task-modal-title"
            className="font-display font-semibold text-lg text-[#17151D] dark:text-white"
          >
            {editingTask ? 'Editar tarefa' : 'Nova tarefa'}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setFavorite((prev) => !prev)}
              aria-label={favorite ? 'Remover dos favoritos' : 'Marcar como favorita'}
              className={`min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg transition-colors ${
                favorite
                  ? 'text-[#8252D8] dark:text-[#B99AF5] bg-[#8252D8]/10'
                  : 'text-[#85818E] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637]'
              }`}
            >
              <Star className={`w-[18px] h-[18px] ${favorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela"
              className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-lg text-[#85818E] hover:text-[#17151D] dark:hover:text-white hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6 py-4 space-y-4">
          <div>
            <label htmlFor="task-title" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              Título *
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error && e.target.value.trim()) setError('');
              }}
              placeholder="Ex.: Preparar reunião de segunda-feira"
              className={`w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border text-[15px] text-[#17151D] dark:text-white placeholder:text-[#9691A1] focus:outline-none transition-colors ${
                error
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-[#E7E4EE] dark:border-[#332E40] focus:border-[#8252D8] dark:focus:border-[#B99AF5]'
              }`}
            />
            {error && (
              <p className="mt-1.5 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="task-desc" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              Descrição
            </label>
            <textarea
              id="task-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalhes opcionais sobre o que precisa ser feito"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white placeholder:text-[#9691A1] focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-date" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
                Data
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setDueDate(val);
                  if (reminderEnabled && !reminderDate) setReminderDate(val);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white tabular-nums focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="task-time" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
                Horário (opcional)
              </label>
              <input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white tabular-nums focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="task-category" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
                Categoria
              </label>
              <select
                id="task-category"
                value={mergedCategories.includes(category) ? category : '__custom'}
                onChange={(e) => {
                  if (e.target.value === '__custom') {
                    setCategory('');
                  } else {
                    setCategory(e.target.value);
                    setCustomCategory('');
                  }
                }}
                className="w-full h-11 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none"
              >
                {mergedCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
                <option value="__custom">Nova categoria...</option>
              </select>
              {!mergedCategories.includes(category) && (
                <input
                  type="text"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  placeholder="Nome da categoria"
                  className="mt-2 w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white focus:border-[#8252D8] focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
                Prioridade
              </label>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-[#F3F0F8] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40]">
                {PRIORITIES.map((p) => {
                  const active = priority === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`h-[34px] rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white dark:bg-[#2C273A] text-[#17151D] dark:text-white shadow-sm'
                          : 'text-[#686472] dark:text-[#9893A3] hover:text-[#17151D] dark:hover:text-white'
                      }`}
                    >
                      {p.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-2">
              Cor da etiqueta
            </label>
            <ColorStickerPicker value={color} onChange={setColor} />
          </div>

          {/* Reminder section */}
          <div className="pt-2 border-t border-[#E7E4EE] dark:border-[#2F2A3B]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#8252D8] dark:text-[#B99AF5]" />
                <span className="text-sm font-medium text-[#17151D] dark:text-white">
                  Lembrete local
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reminderEnabled}
                onClick={handleToggleReminder}
                className={`relative w-11 h-6 rounded-full transition-colors ${
                  reminderEnabled ? 'bg-[#8252D8]' : 'bg-[#D5D0DF] dark:bg-[#3A3449]'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    reminderEnabled ? 'translate-x-[22px]' : 'translate-x-[2px]'
                  }`}
                />
              </button>
            </div>

            {reminderEnabled && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reminder-date" className="block text-xs text-[#85818E] mb-1">
                    Data do lembrete
                  </label>
                  <input
                    id="reminder-date"
                    type="date"
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white tabular-nums focus:border-[#8252D8] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="reminder-time" className="block text-xs text-[#85818E] mb-1">
                    Horário do lembrete
                  </label>
                  <input
                    id="reminder-time"
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white tabular-nums focus:border-[#8252D8] focus:outline-none"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="task-notes" className="block text-xs font-medium text-[#686472] dark:text-[#ABA7B5] mb-1.5">
              Observações
            </label>
            <textarea
              id="task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Anotações extras, lembretes rápidos ou links de referência"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white placeholder:text-[#9691A1] focus:border-[#8252D8] dark:focus:border-[#B99AF5] focus:outline-none resize-none"
            />
          </div>

          {/* Footer actions */}
          <div className="pt-3 border-t border-[#E7E4EE] dark:border-[#2F2A3B] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {editingTask && onDuplicate && (
                <button
                  type="button"
                  onClick={() => {
                    onDuplicate(editingTask.id);
                    onClose();
                  }}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] flex items-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Duplicar
                </button>
              )}
              {editingTask && onMoveToTrash && (
                <button
                  type="button"
                  onClick={() => {
                    onMoveToTrash(editingTask.id);
                    onClose();
                  }}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Excluir
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] px-4 rounded-xl text-sm font-medium text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#2B2637] transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white text-sm font-medium transition-colors active:scale-[0.98]"
              >
                Salvar
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
