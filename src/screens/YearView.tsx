import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Task } from '../types';
import { COLOR_STICKER_MAP } from '../theme/colors';
import {
  buildMonthGrid,
  getTodayKey,
  MONTHS_FULL,
  WEEKDAYS_SHORT,
} from '../utils/dateUtils';

interface YearViewProps {
  tasks: Task[];
  year: number;
  onChangeYear: (year: number) => void;
  onSelectDate: (dateKey: string, month: number, year: number) => void;
  onOpenMonth: (month: number, year: number) => void;
}

export function YearView({
  tasks,
  year,
  onChangeYear,
  onSelectDate,
  onOpenMonth,
}: YearViewProps) {
  const todayKey = getTodayKey();
  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate.startsWith(`${year}-`)) continue;
      const list = map.get(task.dueDate);
      if (list) list.push(task);
      else map.set(task.dueDate, [task]);
    }
    return map;
  }, [tasks, year]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-xl text-[#17151D] dark:text-white tabular-nums">
            {year}
          </h3>
          <p className="text-xs text-[#85818E] dark:text-[#A9A5B2]">
            Selecione um mês ou dia para visualizar e agendar tarefas futuras.
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onChangeYear(new Date().getFullYear())}
            className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5] hover:bg-[#8252D8]/10 transition-colors"
          >
            Ano atual
          </button>
          <button
            type="button"
            onClick={() => onChangeYear(year - 1)}
            aria-label="Ano anterior"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeYear(year + 1)}
            aria-label="Próximo ano"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#686472] dark:text-[#ABA7B5] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {MONTHS_FULL.map((monthName, monthIndex) => {
          const cells = buildMonthGrid(year, monthIndex);
          const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
          const monthCount = tasks.filter((t) => t.dueDate.startsWith(monthPrefix)).length;

          return (
            <div
              key={monthName}
              className="bg-white dark:bg-[#201D28] border border-[#E7E4EE] dark:border-[#2F2A3B] rounded-2xl p-3.5"
            >
              <button
                type="button"
                onClick={() => onOpenMonth(monthIndex, year)}
                className="w-full flex items-center justify-between mb-2.5 text-left group"
              >
                <span className="font-display font-semibold text-sm text-[#17151D] dark:text-white group-hover:text-[#8252D8] dark:group-hover:text-[#B99AF5] transition-colors">
                  {monthName}
                </span>
                {monthCount > 0 && (
                  <span className="text-[11px] font-medium text-[#6A3EC0] dark:text-[#B99AF5] tabular-nums">
                    {monthCount}
                  </span>
                )}
              </button>

              <div className="grid grid-cols-7 gap-0.5 mb-1">
                {WEEKDAYS_SHORT.map((d) => (
                  <span
                    key={d}
                    className="text-center text-[10px] font-medium text-[#85818E]"
                  >
                    {d[0]}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-0.5">
                {cells.map((cell) => {
                  if (!cell.isCurrentMonth) {
                    return <span key={cell.dateKey} className="h-6" />;
                  }
                  const dayTasks = tasksByDate.get(cell.dateKey);
                  const dotColor = dayTasks?.[0] ? COLOR_STICKER_MAP[dayTasks[0].color].hex : null;
                  const isToday = cell.dateKey === todayKey;

                  return (
                    <button
                      key={cell.dateKey}
                      type="button"
                      onClick={() => onSelectDate(cell.dateKey, monthIndex, year)}
                      className={`h-6 rounded-md flex flex-col items-center justify-center relative text-[11px] tabular-nums transition-colors ${
                        isToday
                          ? 'bg-[#8252D8] text-white font-semibold'
                          : dayTasks?.length
                            ? 'bg-[#8252D8]/10 dark:bg-[#B99AF5]/16 text-[#17151D] dark:text-white font-medium hover:bg-[#8252D8]/20'
                            : 'text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#2C273A]'
                      }`}
                    >
                      <span>{cell.dayNumber}</span>
                      {dotColor && !isToday && (
                        <span
                          className="absolute bottom-0.5 w-1 h-1 rounded-full"
                          style={{ backgroundColor: dotColor }}
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
