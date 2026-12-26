import { useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Task, TaskColor } from '../types';
import { COLOR_STICKER_MAP } from '../theme/colors';
import {
  addMonths,
  buildMonthGrid,
  formatDateLong,
  getTodayKey,
  MONTHS_FULL,
  WEEKDAYS_SHORT,
} from '../utils/dateUtils';
import { TaskRow } from '../components/TaskRow';

interface CalendarViewProps {
  tasks: Task[];
  year: number;
  month: number;
  selectedDate: string;
  onChangeMonth: (year: number, month: number) => void;
  onSelectDate: (dateKey: string) => void;
  onCreateForDate: (dateKey: string) => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
}

export function CalendarView({
  tasks,
  year,
  month,
  selectedDate,
  onChangeMonth,
  onSelectDate,
  onCreateForDate,
  onToggleComplete,
  onToggleFavorite,
  onEditTask,
  onDuplicateTask,
  onChangeColor,
  onMoveToTrash,
}: CalendarViewProps) {
  const todayKey = getTodayKey();
  const cells = useMemo(() => buildMonthGrid(year, month), [year, month]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      const list = map.get(task.dueDate);
      if (list) list.push(task);
      else map.set(task.dueDate, [task]);
    }
    return map;
  }, [tasks]);

  const selectedDayTasks = tasksByDate.get(selectedDate) || [];

  const handlePrev = () => {
    const next = addMonths(year, month, -1);
    onChangeMonth(next.year, next.month);
  };

  const handleNext = () => {
    const next = addMonths(year, month, 1);
    onChangeMonth(next.year, next.month);
  };

  const handleToday = () => {
    const now = new Date();
    onChangeMonth(now.getFullYear(), now.getMonth());
    onSelectDate(todayKey);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Month calendar grid */}
      <div className="xl:col-span-7 bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-display font-semibold text-base sm:text-lg text-[#17151D] dark:text-white tabular-nums">
            {MONTHS_FULL[month]} {year}
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleToday}
              className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 transition-colors"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Mês anterior"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Próximo mês"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Weekday header */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEKDAYS_SHORT.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium text-[#85818E] dark:text-[#9E99AA] py-1.5"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {cells.map((cell) => {
            const dayTasks = tasksByDate.get(cell.dateKey) || [];
            const isSelected = cell.dateKey === selectedDate;
            const visibleDots = dayTasks.slice(0, 4);

            return (
              <button
                key={cell.dateKey}
                type="button"
                onClick={() => onSelectDate(cell.dateKey)}
                aria-label={`${cell.dayNumber} de ${MONTHS_FULL[month]}, ${dayTasks.length} tarefas`}
                className={`min-h-[54px] sm:min-h-[68px] p-1.5 sm:p-2 rounded-xl flex flex-col items-center justify-between transition-colors border ${
                  isSelected
                    ? 'bg-[#8252D8]/12 dark:bg-[#B99AF5]/18 border-[#8252D8] dark:border-[#B99AF5]'
                    : 'border-transparent hover:bg-[#F6F4FA] dark:hover:bg-[#272333]'
                } ${!cell.isCurrentMonth ? 'opacity-38' : ''}`}
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium tabular-nums ${
                    cell.isToday
                      ? 'bg-[#8252D8] text-white font-semibold'
                      : isSelected
                        ? 'text-[#6A3EC0] dark:text-[#E7DAFF] font-semibold'
                        : 'text-[#17151D] dark:text-white'
                  }`}
                >
                  {cell.dayNumber}
                </span>

                <div className="flex items-center justify-center gap-0.5 h-2">
                  {visibleDots.map((t) => (
                    <span
                      key={t.id}
                      className={`w-1.5 h-1.5 rounded-full ${t.completed ? 'opacity-40' : ''}`}
                      style={{ backgroundColor: COLOR_STICKER_MAP[t.color].hex }}
                      aria-hidden="true"
                    />
                  ))}
                  {dayTasks.length > 4 && (
                    <span className="text-[9px] text-[#85818E] leading-none font-medium tabular-nums">
                      +
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected date panel */}
      <div className="xl:col-span-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#85818E] dark:text-[#A9A5B2]">
              Data selecionada
            </p>
            <h3 className="font-display font-semibold text-base text-[#17151D] dark:text-white first-letter:uppercase mt-0.5">
              {formatDateLong(selectedDate)}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onCreateForDate(selectedDate)}
            className="shrink-0 min-h-[38px] px-3.5 rounded-xl bg-[#8252D8] hover:bg-[#7142C6] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            Adicionar
          </button>
        </div>

        {selectedDayTasks.length > 0 ? (
          <div className="space-y-2.5">
            {selectedDayTasks.map((task) => (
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
          <div className="rounded-2xl border border-dashed border-[#D7D2E2] dark:border-[#3A344B] p-8 text-center">
            <p className="text-sm font-medium text-[#17151D] dark:text-white">
              Nenhuma tarefa nesta data
            </p>
            <p className="mt-1 text-xs text-[#85818E] dark:text-[#9E99AA]">
              Use o botão acima para agendar um compromisso ou tarefa.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
