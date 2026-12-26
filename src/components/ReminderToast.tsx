import { Bell, Check, Clock, X } from 'lucide-react';
import { ActiveReminder } from '../types';
import { COLOR_STICKER_MAP } from '../theme/colors';
import { formatDateMedium } from '../utils/dateUtils';

interface ReminderToastProps {
  reminder: ActiveReminder | null;
  toastMessage: string | null;
  onCompleteReminder: (taskId: string) => void;
  onSnoozeReminder: (taskId: string, minutes?: number) => void;
  onDismissReminder: () => void;
  onDismissToast: () => void;
}

export function ReminderToast({
  reminder,
  toastMessage,
  onCompleteReminder,
  onSnoozeReminder,
  onDismissReminder,
  onDismissToast,
}: ReminderToastProps) {
  return (
    <div className="fixed bottom-24 sm:bottom-6 left-4 right-4 sm:left-auto sm:right-24 z-40 flex flex-col gap-2.5 pointer-events-none max-w-sm sm:w-[360px] ml-auto">
      {reminder && (
        <div
          role="alert"
          className="pointer-events-auto bg-white dark:bg-[#24202F] border border-[#E7E4EE] dark:border-[#3A344B] rounded-2xl shadow-xl p-4"
        >
          <div className="flex items-start gap-3">
            <div
              className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: COLOR_STICKER_MAP[reminder.color].hex }}
            >
              <Bell className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#6A3EC0] dark:text-[#B99AF5]">
                Lembrete agendado
              </p>
              <p className="text-sm font-semibold text-[#17151D] dark:text-white leading-snug mt-0.5 break-words">
                {reminder.title}
              </p>
              <p className="text-xs text-[#85818E] tabular-nums mt-0.5">
                {formatDateMedium(reminder.dueDate)}
                {reminder.dueTime ? ` às ${reminder.dueTime}` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissReminder}
              aria-label="Fechar lembrete"
              className="shrink-0 p-1 rounded-lg text-[#85818E] hover:text-[#17151D] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onSnoozeReminder(reminder.taskId, 10)}
              className="min-h-[34px] px-3 rounded-lg text-xs font-medium text-[#4C4856] dark:text-[#C4C0CE] hover:bg-[#F3F0F8] dark:hover:bg-[#312C40] flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              Adiar 10 min
            </button>
            <button
              type="button"
              onClick={() => {
                onCompleteReminder(reminder.taskId);
                onDismissReminder();
              }}
              className="min-h-[34px] px-3 rounded-lg text-xs font-medium bg-[#8252D8] hover:bg-[#7142C6] text-white flex items-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Concluir
            </button>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto self-end sm:self-auto bg-[#17151D] dark:bg-[#FFFFFF] text-white dark:text-[#17151D] px-4 py-2.5 rounded-xl shadow-lg flex items-center justify-between gap-3 text-sm font-medium"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dispensar aviso"
            className="opacity-70 hover:opacity-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
