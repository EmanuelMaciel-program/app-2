const WEEKDAYS_FULL = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

export const WEEKDAYS_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

export const MONTHS_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const MONTHS_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(dateKey: string, days: number): string {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + days);
  return toDateKey(d);
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}

/** Returns Monday (week start) for the given dateKey */
export function getWeekStart(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toDateKey(d);
}

export function getWeekDays(weekStartKey: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStartKey, i));
}

export function getWeekdayName(dateKey: string): string {
  return WEEKDAYS_FULL[parseDateKey(dateKey).getDay()];
}

export function formatDateLong(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const weekday = WEEKDAYS_FULL[d.getDay()].toLowerCase();
  const day = d.getDate();
  const month = MONTHS_FULL[d.getMonth()].toLowerCase();
  return `${weekday}, ${day} de ${month} de ${d.getFullYear()}`;
}

export function formatDateMedium(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const day = d.getDate();
  const month = MONTHS_SHORT[d.getMonth()].toLowerCase();
  const currentYear = new Date().getFullYear();
  if (d.getFullYear() !== currentYear) {
    return `${day} ${month} ${d.getFullYear()}`;
  }
  return `${day} ${month}`;
}

export function formatDateFullShort(dateKey: string): string {
  const d = parseDateKey(dateKey);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}/${d.getFullYear()}`;
}

export function formatRelativeDayTitle(dateKey: string, todayKey = getTodayKey()): {
  title: string;
  subtitle: string;
  isToday: boolean;
  isTomorrow: boolean;
  isPast: boolean;
} {
  const tomorrowKey = addDays(todayKey, 1);
  const yesterdayKey = addDays(todayKey, -1);
  const isToday = dateKey === todayKey;
  const isTomorrow = dateKey === tomorrowKey;
  const isPast = dateKey < todayKey;
  const weekday = getWeekdayName(dateKey);
  const medium = formatDateMedium(dateKey);

  if (isToday) {
    return { title: 'Hoje', subtitle: `${weekday} · ${medium}`, isToday, isTomorrow, isPast };
  }
  if (isTomorrow) {
    return { title: 'Amanhã', subtitle: `${weekday} · ${medium}`, isToday, isTomorrow, isPast };
  }
  if (dateKey === yesterdayKey) {
    return { title: 'Ontem', subtitle: `${weekday} · ${medium}`, isToday, isTomorrow, isPast };
  }
  return { title: weekday, subtitle: formatDateFullShort(dateKey), isToday, isTomorrow, isPast };
}

export function formatWeekRangeLabel(weekStartKey: string): string {
  const weekEndKey = addDays(weekStartKey, 6);
  const start = parseDateKey(weekStartKey);
  const end = parseDateKey(weekEndKey);
  const startDay = start.getDate();
  const endDay = end.getDate();
  if (start.getMonth() === end.getMonth()) {
    return `${startDay}–${endDay} de ${MONTHS_FULL[start.getMonth()]} ${start.getFullYear()}`;
  }
  if (start.getFullYear() === end.getFullYear()) {
    return `${startDay} ${MONTHS_SHORT[start.getMonth()]} – ${endDay} ${MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`;
  }
  return `${startDay} ${MONTHS_SHORT[start.getMonth()]} ${start.getFullYear()} – ${endDay} ${MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`;
}

export interface MonthCalendarCell {
  dateKey: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

/** Builds a 6-row (42-cell) Monday-first calendar grid for a month */
export function buildMonthGrid(year: number, month: number): MonthCalendarCell[] {
  const todayKey = getTodayKey();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const startDate = new Date(year, month, 1 - startOffset);

  const cells: MonthCalendarCell[] = [];
  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(startDate);
    cellDate.setDate(startDate.getDate() + i);
    cells.push({
      dateKey: toDateKey(cellDate),
      dayNumber: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
      isToday: toDateKey(cellDate) === todayKey,
    });
  }
  return cells;
}

export function getGreetingByHour(name: string): string {
  const hour = new Date().getHours();
  const firstName = name.trim().split(/\s+/)[0] || 'Usuário';
  if (hour < 12) return `Bom dia, ${firstName}`;
  if (hour < 18) return `Boa tarde, ${firstName}`;
  return `Boa noite, ${firstName}`;
}

export function formatReminderStamp(dateKey: string, time: string): string {
  if (!dateKey) return '';
  const day = formatDateFullShort(dateKey);
  return time ? `${day} às ${time}` : day;
}
