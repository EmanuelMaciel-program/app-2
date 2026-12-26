import { ArrowRight, CalendarDays, Plus } from 'lucide-react';
import { NavSection, Task, TaskColor, UserProfile } from '../types';
import { COLOR_STICKERS } from '../theme/colors';
import {
  formatDateLong,
  getGreetingByHour,
  getTodayKey,
} from '../utils/dateUtils';
import { TaskRow } from '../components/TaskRow';

interface DashboardScreenProps {
  profile: UserProfile;
  activeTasks: Task[];
  stats: {
    todayAll: Task[];
    todayPending: Task[];
    todayCompleted: Task[];
    overdue: Task[];
    pendingCount: number;
    completedCount: number;
    favoritesCount: number;
    totalCount: number;
    thisWeekCount: number;
    thisWeekCompleted: number;
    completionRate: number;
    todayRate: number;
  };
  onNavigate: (section: NavSection) => void;
  onCreateTask: (dateKey?: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
}

export function DashboardScreen({
  profile,
  activeTasks,
  stats,
  onNavigate,
  onCreateTask,
  onToggleComplete,
  onToggleFavorite,
  onEditTask,
  onDuplicateTask,
  onChangeColor,
  onMoveToTrash,
}: DashboardScreenProps) {
  const todayKey = getTodayKey();
  const greeting = getGreetingByHour(profile.name);
  const formattedToday = formatDateLong(todayKey);

  const upcomingTasks = activeTasks
    .filter((t) => !t.completed && t.dueDate > todayKey)
    .slice(0, 5);

  const todayDisplayTasks = stats.todayAll.slice(0, 6);

  // Productivity SVG ring calculation
  const ringRadius = 30;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference - (stats.todayRate / 100) * circumference;

  // Color distribution of pending tasks (for clean bar chart)
  const colorBreakdown = COLOR_STICKERS.map((token) => ({
    token,
    count: activeTasks.filter((t) => !t.completed && t.color === token.id).length,
  })).filter((entry) => entry.count > 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Greeting Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-sm text-[#85818E] dark:text-[#A9A5B2] first-letter:uppercase">
            {formattedToday}
          </p>
          <h2 className="mt-1 font-display font-bold text-2xl sm:text-3xl tracking-tight text-[#17151D] dark:text-white [text-wrap:balance]">
            {greeting}
          </h2>
          <p className="mt-1.5 text-sm text-[#686472] dark:text-[#ABA7B5]">
            {stats.todayPending.length > 0
              ? `Você tem ${stats.todayPending.length} ${stats.todayPending.length === 1 ? 'tarefa pendente' : 'tarefas pendentes'} para hoje.`
              : stats.todayAll.length > 0
                ? 'Todas as tarefas de hoje foram concluídas.'
                : 'Nenhuma tarefa pendente para hoje.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCreateTask(todayKey)}
          className="self-start sm:self-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap active:scale-[0.98]"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          Adicionar tarefa
        </button>
      </section>

      {/* Summary metrics strip (single-elevation flat cards with hairline border, no nesting) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Resumo de produtividade">
        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] hover:border-[#8252D8]/50 dark:hover:border-[#B99AF5]/40 transition-colors"
        >
          <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2]">
            Tarefas de hoje
          </p>
          <p className="mt-2 font-display font-bold text-2xl sm:text-3xl text-[#17151D] dark:text-white tabular-nums">
            {stats.todayAll.length}
          </p>
          <p className="mt-1 text-xs text-[#686472] dark:text-[#9E99AA] tabular-nums">
            {stats.todayCompleted.length} concluída{stats.todayCompleted.length === 1 ? '' : 's'} · {stats.todayPending.length} restante{stats.todayPending.length === 1 ? '' : 's'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] hover:border-[#8252D8]/50 dark:hover:border-[#B99AF5]/40 transition-colors"
        >
          <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2]">
            Pendentes
          </p>
          <p className="mt-2 font-display font-bold text-2xl sm:text-3xl text-[#17151D] dark:text-white tabular-nums">
            {stats.pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#686472] dark:text-[#9E99AA] tabular-nums">
            {stats.overdue.length > 0
              ? `${stats.overdue.length} em atraso`
              : `${stats.thisWeekCount} nos próximos 7 dias`}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('completed')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] hover:border-[#8252D8]/50 dark:hover:border-[#B99AF5]/40 transition-colors"
        >
          <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2]">
            Concluídas
          </p>
          <p className="mt-2 font-display font-bold text-2xl sm:text-3xl text-[#17151D] dark:text-white tabular-nums">
            {stats.completedCount}
          </p>
          <p className="mt-1 text-xs text-[#686472] dark:text-[#9E99AA] tabular-nums">
            {stats.completionRate}% do total registrado
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('favorites')}
          className="text-left p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] hover:border-[#8252D8]/50 dark:hover:border-[#B99AF5]/40 transition-colors"
        >
          <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2]">
            Favoritas
          </p>
          <p className="mt-2 font-display font-bold text-2xl sm:text-3xl text-[#8252D8] dark:text-[#B99AF5] tabular-nums">
            {stats.favoritesCount}
          </p>
          <p className="mt-1 text-xs text-[#686472] dark:text-[#9E99AA]">
            Acesso rápido a prioridades
          </p>
        </button>
      </section>

      {/* Main split workspace: Today + Upcoming & Productivity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left column: Today's tasks */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display font-semibold text-base text-[#17151D] dark:text-white">
              Foco de hoje
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
            >
              Ver todas
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {stats.overdue.length > 0 && (
            <div className="space-y-2 pb-2">
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                Pendentes de datas anteriores ({stats.overdue.length})
              </p>
              {stats.overdue.slice(0, 2).map((task) => (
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
          )}

          {todayDisplayTasks.length > 0 ? (
            <div className="space-y-2.5">
              {todayDisplayTasks.map((task) => (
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
            <div className="rounded-2xl border border-dashed border-[#D7D2E2] dark:border-[#3A344B] bg-white/60 dark:bg-[#201D28]/60 px-6 py-10 text-center">
              <CalendarDays className="w-8 h-8 text-[#8252D8] dark:text-[#B99AF5] mx-auto mb-3 opacity-80" />
              <p className="text-sm font-medium text-[#17151D] dark:text-white">
                Seu dia está livre
              </p>
              <p className="mt-1 text-xs text-[#85818E] dark:text-[#9E99AA]">
                Adicione uma tarefa para organizar seus horários de hoje.
              </p>
              <button
                type="button"
                onClick={() => onCreateTask(todayKey)}
                className="mt-4 min-h-[38px] px-4 rounded-xl bg-[#8252D8]/12 dark:bg-[#B99AF5]/16 text-[#6A3EC0] dark:text-[#E2D4FF] text-xs font-medium hover:bg-[#8252D8]/20 transition-colors"
              >
                Criar tarefa para hoje
              </button>
            </div>
          )}
        </section>

        {/* Right column: Productivity indicator + Upcoming */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Productivity Progress Card */}
          <div className="p-5 rounded-2xl bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B]">
            <h3 className="font-display font-semibold text-base text-[#17151D] dark:text-white">
              Progresso diário
            </h3>
            <div className="mt-4 flex items-center gap-5">
              <div className="relative shrink-0 w-[76px] h-[76px] flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 76 76" aria-hidden="true">
                  <circle
                    cx="38"
                    cy="38"
                    r={ringRadius}
                    fill="none"
                    className="stroke-[#EFEBF7] dark:stroke-[#2E293B]"
                    strokeWidth="7"
                  />
                  <circle
                    cx="38"
                    cy="38"
                    r={ringRadius}
                    fill="none"
                    stroke="#8252D8"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-300"
                  />
                </svg>
                <span className="absolute text-sm font-bold text-[#17151D] dark:text-white tabular-nums">
                  {stats.todayRate}%
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-sm font-medium text-[#17151D] dark:text-white tabular-nums">
                  {stats.todayCompleted.length} de {stats.todayAll.length} concluídas hoje
                </p>
                <p className="text-xs text-[#85818E] dark:text-[#A9A5B2] tabular-nums">
                  Esta semana: {stats.thisWeekCompleted} concluídas de {stats.thisWeekCount} agendadas.
                </p>
              </div>
            </div>

            {colorBreakdown.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E7E4EE] dark:border-[#2F2A3B]">
                <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2] mb-2.5">
                  Pendentes por etiqueta
                </p>
                <div className="h-2 rounded-full overflow-hidden flex bg-[#F3F0F8] dark:bg-[#2C273A]">
                  {colorBreakdown.map(({ token, count }) => (
                    <div
                      key={token.id}
                      style={{
                        width: `${(count / Math.max(stats.pendingCount, 1)) * 100}%`,
                        backgroundColor: token.hex,
                      }}
                      title={`${token.label}: ${count}`}
                    />
                  ))}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-[#686472] dark:text-[#ABA7B5]">
                  {colorBreakdown.map(({ token, count }) => (
                    <span key={token.id} className="inline-flex items-center gap-1.5 tabular-nums">
                      <span
                        className="w-2 h-2 rounded-sm shrink-0"
                        style={{ backgroundColor: token.hex }}
                        aria-hidden="true"
                      />
                      {token.label} ({count})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Upcoming tasks */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-base text-[#17151D] dark:text-white">
                Próximas tarefas
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:underline"
              >
                Abrir agenda
              </button>
            </div>

            {upcomingTasks.length > 0 ? (
              <div className="space-y-2.5">
                {upcomingTasks.map((task) => (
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
            ) : (
              <p className="text-sm text-[#85818E] dark:text-[#9E99AA] py-4">
                Nenhuma tarefa futura cadastrada ainda.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
