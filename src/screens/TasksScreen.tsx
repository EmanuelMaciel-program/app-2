import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Task,
  TaskColor,
  TaskFilters,
  TasksViewMode,
} from '../types';
import { COLOR_STICKERS, PRIORITIES } from '../theme/colors';
import {
  addDays,
  formatRelativeDayTitle,
  formatWeekRangeLabel,
  getTodayKey,
  getWeekDays,
  getWeekStart,
} from '../utils/dateUtils';
import { TaskRow } from '../components/TaskRow';
import { CalendarView } from './CalendarView';
import { YearView } from './YearView';

interface TasksScreenProps {
  activeTasks: Task[];
  categories: string[];
  filters: TaskFilters;
  onFiltersChange: (next: TaskFilters) => void;
  onCreateTask: (dateKey?: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
}

const VIEW_MODES: { id: TasksViewMode; label: string }[] = [
  { id: 'list', label: 'Lista' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
  { id: 'year', label: 'Ano' },
];

export function TasksScreen({
  activeTasks,
  categories,
  filters,
  onFiltersChange,
  onCreateTask,
  onToggleComplete,
  onToggleFavorite,
  onEditTask,
  onDuplicateTask,
  onChangeColor,
  onMoveToTrash,
}: TasksScreenProps) {
  const todayKey = getTodayKey();
  const [viewMode, setViewMode] = useState<TasksViewMode>('list');
  const [showFilters, setShowFilters] = useState(false);
  const [weekStart, setWeekStart] = useState(() => getWeekStart(todayKey));
  const [calYear, setCalYear] = useState(() => new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(() => new Date().getMonth());
  const [selectedDate, setSelectedDate] = useState(todayKey);

  const filteredTasks = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return activeTasks.filter((task) => {
      if (filters.color !== 'all' && task.color !== filters.color) return false;
      if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
      if (filters.category !== 'all' && task.category !== filters.category) return false;
      if (q) {
        const hay = `${task.title} ${task.description} ${task.notes} ${task.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeTasks, filters]);

  const hasActiveFilter =
    filters.color !== 'all' || filters.priority !== 'all' || filters.category !== 'all' || filters.query.trim() !== '';

  // Group tasks for Google-Tasks-inspired chronological List view
  const groupedList = useMemo(() => {
    const pending = filteredTasks.filter((t) => !t.completed);
    const overdue = pending.filter((t) => t.dueDate < todayKey);
    const upcomingByDate = new Map<string, Task[]>();

    // Show today, tomorrow, and the rest of the next 7 days by default (plus any date that has tasks)
    const futureLimit = addDays(todayKey, 7);
    const futureOverflow: Task[] = [];

    for (const task of pending) {
      if (task.dueDate < todayKey) continue;
      if (task.dueDate <= futureLimit) {
        const existing = upcomingByDate.get(task.dueDate);
        if (existing) existing.push(task);
        else upcomingByDate.set(task.dueDate, [task]);
      } else {
        futureOverflow.push(task);
      }
    }

    // Ensure Hoje and Amanhã always appear clearly for quick scheduling
    const dayKeys = new Set<string>([todayKey, addDays(todayKey, 1)]);
    for (const key of upcomingByDate.keys()) dayKeys.add(key);
    const sortedDayKeys = Array.from(dayKeys).sort();

    return {
      overdue,
      daySections: sortedDayKeys.map((dateKey) => ({
        dateKey,
        meta: formatRelativeDayTitle(dateKey, todayKey),
        tasks: upcomingByDate.get(dateKey) || [],
      })),
      futureOverflow,
    };
  }, [filteredTasks, todayKey]);

  // Week view days
  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
      {/* Toolbar: view mode switcher + filter toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#ECE8F3] dark:bg-[#231F2E] self-start"
          role="tablist"
          aria-label="Modo de visualização"
        >
          {VIEW_MODES.map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setViewMode(mode.id)}
                className={`min-h-[34px] px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#312B40] text-[#17151D] dark:text-white shadow-sm'
                    : 'text-[#686472] dark:text-[#A9A5B2] hover:text-[#17151D] dark:hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {/* Mobile search input */}
          <div className="relative flex sm:hidden items-center flex-1">
            <Search className="w-4 h-4 text-[#85818E] absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => onFiltersChange({ ...filters, query: e.target.value })}
              placeholder="Buscar..."
              aria-label="Buscar tarefas"
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] text-sm text-[#17151D] dark:text-white"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap ${
              showFilters || hasActiveFilter
                ? 'border-[#8252D8] text-[#6A3EC0] dark:text-[#B99AF5] bg-[#8252D8]/8'
                : 'border-[#E7E4EE] dark:border-[#2F2A3B] bg-white dark:bg-[#201D28] text-[#4C4856] dark:text-[#C4C0CE]'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={() => onFiltersChange({ query: '', color: 'all', priority: 'all', category: 'all' })}
              className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-[#85818E] hover:text-[#17151D] dark:hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              Limpar
            </button>
          )}
        </div>
      </div>

      {/* Expandable filters bar */}
      {showFilters && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-[#85818E] mb-1.5">
              Categoria
            </label>
            <select
              id="filter-category"
              value={filters.category}
              onChange={(e) => onFiltersChange({ ...filters, category: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white"
            >
              <option value="all">Todas as categorias</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-priority" className="block text-xs font-medium text-[#85818E] mb-1.5">
              Prioridade
            </label>
            <select
              id="filter-priority"
              value={filters.priority}
              onChange={(e) => onFiltersChange({ ...filters, priority: e.target.value as TaskFilters['priority'] })}
              className="w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white"
            >
              <option value="all">Todas as prioridades</option>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-color" className="block text-xs font-medium text-[#85818E] mb-1.5">
              Etiqueta colorida
            </label>
            <select
              id="filter-color"
              value={filters.color}
              onChange={(e) => onFiltersChange({ ...filters, color: e.target.value as TaskFilters['color'] })}
              className="w-full h-10 px-3 rounded-xl bg-[#F8F7FA] dark:bg-[#18151F] border border-[#E7E4EE] dark:border-[#332E40] text-sm text-[#17151D] dark:text-white"
            >
              <option value="all">Todas as cores</option>
              {COLOR_STICKERS.map((token) => (
                <option key={token.id} value={token.id}>
                  {token.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* LIST VIEW (Chronological like Google Tasks) */}
      {viewMode === 'list' && (
        <div className="space-y-6">
          {groupedList.overdue.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-sm text-red-600 dark:text-red-400">
                  Atrasadas · {groupedList.overdue.length}
                </h3>
              </div>
              <div className="space-y-2">
                {groupedList.overdue.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEditTask}
                    onDuplicate={onDuplicateTask}
                    onChangeColor={onChangeColor}
                    onMoveToTrash={onMoveToTrash}
                  />
                ))}
              </div>
            </section>
          )}

          {groupedList.daySections.map(({ dateKey, meta, tasks }) => (
            <section key={dateKey} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E7E4EE] dark:border-[#2E293A]">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <h3
                    className={`font-display font-semibold text-base ${
                      meta.isToday
                        ? 'text-[#6A3EC0] dark:text-[#B99AF5]'
                        : 'text-[#17151D] dark:text-white'
                    }`}
                  >
                    {meta.title}
                  </h3>
                  <span className="text-xs text-[#85818E] dark:text-[#9E99AA] tabular-nums truncate">
                    {meta.subtitle}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onCreateTask(dateKey)}
                  className="shrink-0 min-h-[32px] px-2.5 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Adicionar
                </button>
              </div>

              {tasks.length > 0 ? (
                <div className="space-y-2">
                  {tasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      onToggleComplete={onToggleComplete}
                      onToggleFavorite={onToggleFavorite}
                      onEdit={onEditTask}
                      onDuplicate={onDuplicateTask}
                      onChangeColor={onChangeColor}
                      onMoveToTrash={onMoveToTrash}
                      showDate={false}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#9893A3] dark:text-[#7E788C] py-2 pl-1">
                  Nenhuma tarefa pendente para esta data.
                </p>
              )}
            </section>
          ))}

          {groupedList.futureOverflow.length > 0 && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E7E4EE] dark:border-[#2E293A]">
                <h3 className="font-display font-semibold text-base text-[#17151D] dark:text-white">
                  Próximas datas
                </h3>
                <span className="text-xs text-[#85818E] tabular-nums">
                  {groupedList.futureOverflow.length}
                </span>
              </div>
              <div className="space-y-2">
                {groupedList.futureOverflow.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggleComplete={onToggleComplete}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEditTask}
                    onDuplicate={onDuplicateTask}
                    onChangeColor={onChangeColor}
                    onMoveToTrash={onMoveToTrash}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display font-semibold text-base sm:text-lg text-[#17151D] dark:text-white tabular-nums">
              {formatWeekRangeLabel(weekStart)}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setWeekStart(getWeekStart(todayKey))}
                className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 transition-colors"
              >
                Semana atual
              </button>
              <button
                type="button"
                onClick={() => setWeekStart(addDays(weekStart, -7))}
                aria-label="Semana anterior"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeekStart(addDays(weekStart, 7))}
                aria-label="Próxima semana"
                className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {weekDays.map((dateKey) => {
              const meta = formatRelativeDayTitle(dateKey, todayKey);
              const dayTasks = filteredTasks.filter((t) => t.dueDate === dateKey);
              return (
                <section key={dateKey} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#E7E4EE] dark:border-[#2E293A]">
                    <div className="flex items-baseline gap-2.5">
                      <h4
                        className={`font-display font-semibold text-sm sm:text-base ${
                          meta.isToday
                            ? 'text-[#6A3EC0] dark:text-[#B99AF5]'
                            : 'text-[#17151D] dark:text-white'
                        }`}
                      >
                        {meta.title}
                      </h4>
                      <span className="text-xs text-[#85818E] tabular-nums">
                        {meta.subtitle}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCreateTask(dateKey)}
                      className="min-h-[30px] px-2.5 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </div>

                  {dayTasks.length > 0 ? (
                    <div className="space-y-2">
                      {dayTasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          onToggleComplete={onToggleComplete}
                          onToggleFavorite={onToggleFavorite}
                          onEdit={onEditTask}
                          onDuplicate={onDuplicateTask}
                          onChangeColor={onChangeColor}
                          onMoveToTrash={onMoveToTrash}
                          showDate={false}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#9893A3] dark:text-[#7E788C] py-1.5 pl-1">
                      Sem tarefas agendadas.
                    </p>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* MONTH VIEW */}
      {viewMode === 'month' && (
        <CalendarView
          tasks={filteredTasks}
          year={calYear}
          month={calMonth}
          selectedDate={selectedDate}
          onChangeMonth={(y, m) => {
            setCalYear(y);
            setCalMonth(m);
          }}
          onSelectDate={setSelectedDate}
          onCreateForDate={onCreateTask}
          onToggleComplete={onToggleComplete}
          onToggleFavorite={onToggleFavorite}
          onEditTask={onEditTask}
          onDuplicateTask={onDuplicateTask}
          onChangeColor={onChangeColor}
          onMoveToTrash={onMoveToTrash}
        />
      )}

      {/* YEAR VIEW */}
      {viewMode === 'year' && (
        <YearView
          tasks={filteredTasks}
          year={calYear}
          onChangeYear={setCalYear}
          onOpenMonth={(m, y) => {
            setCalMonth(m);
            setCalYear(y);
            setViewMode('month');
          }}
          onSelectDate={(dateKey, m, y) => {
            setSelectedDate(dateKey);
            setCalMonth(m);
            setCalYear(y);
            setViewMode('month');
          }}
        />
      )}
    </div>
  );
}
