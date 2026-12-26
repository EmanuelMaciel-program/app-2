import { Task } from '../types';

export type NotificationPermissionState = 'granted' | 'denied' | 'default' | 'unsupported';

export function getNotificationPermission(): NotificationPermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function showBrowserNotification(task: Task): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    const detail = task.dueTime ? `Agendada para ${task.dueTime}` : 'Lembrete do AgendaPro AI';
    new Notification(task.title, {
      body: task.description ? `${detail} — ${task.description}` : detail,
      icon: '/src/assets/images/agendapro_icon_1798253403635.jpg',
      tag: `agendapro_${task.id}`,
    });
  } catch {
    // Graceful silent fallback when blocked inside sandboxed frames
  }
}

export function isReminderDue(task: Task, now = new Date()): boolean {
  if (task.trashed || task.completed || !task.reminderEnabled) return false;
  if (task.reminderNotifiedAt) return false;
  if (!task.reminderDate || !/^\d{4}-\d{2}-\d{2}$/.test(task.reminderDate)) return false;

  const time = task.reminderTime && /^\d{2}:\d{2}$/.test(task.reminderTime) ? task.reminderTime : '09:00';
  const [y, m, d] = task.reminderDate.split('-').map(Number);
  const [hh, mm] = time.split(':').map(Number);
  const target = new Date(y, m - 1, d, hh, mm, 0, 0);

  // Trigger if current time reached reminder and within 24h window so ancient tasks don't spam on boot
  const diffMs = now.getTime() - target.getTime();
  return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000;
}
