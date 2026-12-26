import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActiveReminder,
  AppSettings,
  Task,
  TaskColor,
  TaskInput,
  UserProfile,
} from '../types';
import {
  profileRepository,
  settingsRepository,
  taskRepository,
} from '../repository/storage';
import {
  isReminderDue,
  showBrowserNotification,
} from '../notifications/reminderService';
import { generateId } from '../utils/idUtils';
import { addDays, getTodayKey, toDateKey } from '../utils/dateUtils';
import { DEFAULT_CATEGORIES } from '../theme/colors';

function sortTasksChronologically(a: Task, b: Task): number {
  if (a.dueDate !== b.dueDate) {
    return a.dueDate.localeCompare(b.dueDate);
  }
  if (a.completed !== b.completed) {
    return a.completed ? 1 : -1;
  }
  const timeA = a.dueTime || '99:99';
  const timeB = b.dueTime || '99:99';
  if (timeA !== timeB) {
    return timeA.localeCompare(timeB);
  }
  const priorityRank = { urgent: 0, high: 1, medium: 2, low: 3 };
  if (priorityRank[a.priority] !== priorityRank[b.priority]) {
    return priorityRank[a.priority] - priorityRank[b.priority];
  }
  return a.createdAt.localeCompare(b.createdAt);
}

export function useAgendaStore() {
  const [tasks, setTasks] = useState<Task[]>(() => taskRepository.loadAll());
  const [profile, setProfile] = useState<UserProfile>(() => profileRepository.load());
  const [settings, setSettings] = useState<AppSettings>(() => settingsRepository.load());
  const [activeReminder, setActiveReminder] = useState<ActiveReminder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Persist tasks on change
  useEffect(() => {
    taskRepository.saveAll(tasks);
  }, [tasks]);

  // Persist profile on change
  useEffect(() => {
    profileRepository.save(profile);
  }, [profile]);

  // Persist settings on change
  useEffect(() => {
    settingsRepository.save(settings);
  }, [settings]);

  // Check local reminders every 30s when notifications are enabled
  useEffect(() => {
    if (!settings.notificationsEnabled) return;

    const checkReminders = () => {
      const now = new Date();
      let triggeredTask: Task | null = null;
      setTasks((prev) => {
        let changed = false;
        const next = prev.map((task) => {
          if (!triggeredTask && isReminderDue(task, now)) {
            changed = true;
            triggeredTask = task;
            return { ...task, reminderNotifiedAt: now.toISOString() };
          }
          return task;
        });
        return changed ? next : prev;
      });
      if (triggeredTask) {
        const dueTask = triggeredTask as Task;
        showBrowserNotification(dueTask);
        setActiveReminder({
          taskId: dueTask.id,
          title: dueTask.title,
          dueDate: dueTask.dueDate,
          dueTime: dueTask.dueTime,
          color: dueTask.color,
          triggeredAt: now.toISOString(),
        });
      }
    };

    const initialTimer = window.setTimeout(checkReminders, 4000);
    const interval = window.setInterval(checkReminders, 30000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [settings.notificationsEnabled]);

  const addTask = useCallback((input: TaskInput): Task => {
    const nowIso = new Date().toISOString();
    const newTask: Task = {
      id: generateId('task'),
      title: input.title.trim(),
      description: input.description.trim(),
      notes: input.notes.trim(),
      createdAt: nowIso,
      updatedAt: nowIso,
      dueDate: input.dueDate,
      dueTime: input.dueTime,
      priority: input.priority,
      color: input.color,
      category: input.category.trim() || 'Pessoal',
      completed: false,
      completedAt: null,
      favorite: input.favorite,
      trashed: false,
      trashedAt: null,
      reminderEnabled: input.reminderEnabled,
      reminderDate: input.reminderEnabled ? input.reminderDate || input.dueDate : '',
      reminderTime: input.reminderEnabled ? input.reminderTime || input.dueTime || '09:00' : '',
      reminderNotifiedAt: null,
    };
    setTasks((prev) => [newTask, ...prev]);
    notify('Tarefa criada');
    return newTask;
  }, [notify]);

  const updateTask = useCallback((id: string, input: Partial<TaskInput>) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const reminderChanged =
          input.reminderDate !== undefined && input.reminderDate !== task.reminderDate ||
          input.reminderTime !== undefined && input.reminderTime !== task.reminderTime ||
          input.reminderEnabled !== undefined && input.reminderEnabled !== task.reminderEnabled;

        return {
          ...task,
          ...input,
          title: input.title !== undefined ? input.title.trim() : task.title,
          description: input.description !== undefined ? input.description.trim() : task.description,
          notes: input.notes !== undefined ? input.notes.trim() : task.notes,
          category: input.category !== undefined ? input.category.trim() || 'Pessoal' : task.category,
          reminderNotifiedAt: reminderChanged ? null : task.reminderNotifiedAt,
          updatedAt: nowIso,
        };
      }),
    );
    notify('Alterações salvas');
  }, [notify]);

  const toggleComplete = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    let becameCompleted = false;
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        becameCompleted = !task.completed;
        return {
          ...task,
          completed: becameCompleted,
          completedAt: becameCompleted ? nowIso : null,
          updatedAt: nowIso,
        };
      }),
    );
    notify(becameCompleted ? 'Tarefa concluída' : 'Tarefa reaberta');
  }, [notify]);

  const toggleFavorite = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    let added = false;
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        added = !task.favorite;
        return {
          ...task,
          favorite: added,
          updatedAt: nowIso,
        };
      }),
    );
    notify(added ? 'Adicionada aos favoritos' : 'Removida dos favoritos');
  }, [notify]);

  const changeColor = useCallback((id: string, color: TaskColor) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, color, updatedAt: nowIso } : task)),
    );
  }, []);

  const duplicateTask = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const copy: Task = {
        ...target,
        id: generateId('task'),
        title: `${target.title} (cópia)`,
        completed: false,
        completedAt: null,
        trashed: false,
        trashedAt: null,
        reminderNotifiedAt: null,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return [copy, ...prev];
    });
    notify('Tarefa duplicada');
  }, [notify]);

  const moveToTrash = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, trashed: true, trashedAt: nowIso, updatedAt: nowIso } : task,
      ),
    );
    setActiveReminder((prev) => (prev?.taskId === id ? null : prev));
    notify('Movida para a lixeira');
  }, [notify]);

  const restoreFromTrash = useCallback((id: string) => {
    const nowIso = new Date().toISOString();
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, trashed: false, trashedAt: null, updatedAt: nowIso } : task,
      ),
    );
    notify('Tarefa restaurada');
  }, [notify]);

  const deletePermanently = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    notify('Excluída permanentemente');
  }, [notify]);

  const emptyTrash = useCallback(() => {
    setTasks((prev) => prev.filter((task) => !task.trashed));
    notify('Lixeira esvaziada');
  }, [notify]);

  const snoozeReminder = useCallback((taskId: string, minutes = 10) => {
    const snoozeDate = new Date(Date.now() + minutes * 60 * 1000);
    const dateKey = toDateKey(snoozeDate);
    const hh = String(snoozeDate.getHours()).padStart(2, '0');
    const mm = String(snoozeDate.getMinutes()).padStart(2, '0');
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              reminderEnabled: true,
              reminderDate: dateKey,
              reminderTime: `${hh}:${mm}`,
              reminderNotifiedAt: null,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    );
    setActiveReminder(null);
    notify(`Lembrete adiado em ${minutes} min`);
  }, [notify]);

  const dismissReminder = useCallback(() => {
    setActiveReminder(null);
  }, []);

  const updateProfile = useCallback((next: UserProfile) => {
    setProfile(next);
    notify('Perfil atualizado');
  }, [notify]);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const exportBackup = useCallback(() => {
    const json = taskRepository.exportPayload(tasks, profile, settings);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agendapro-backup-${getTodayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Backup exportado');
  }, [tasks, profile, settings, notify]);

  const importBackup = useCallback((rawJson: string): boolean => {
    const parsed = taskRepository.parseImportPayload(rawJson);
    if (!parsed) {
      notify('Arquivo de backup inválido');
      return false;
    }
    setTasks(parsed.tasks);
    if (parsed.profile) {
      setProfile((prev) => ({
        ...prev,
        name: parsed.profile?.name?.trim() || prev.name,
        email: parsed.profile?.email?.trim() ?? prev.email,
        role: parsed.profile?.role?.trim() ?? prev.role,
        avatarUrl: parsed.profile?.avatarUrl !== undefined ? parsed.profile.avatarUrl : prev.avatarUrl,
      }));
    }
    if (parsed.settings) {
      setSettings((prev) => ({ ...prev, ...parsed.settings }));
    }
    notify(`${parsed.tasks.length} tarefas importadas`);
    return true;
  }, [notify]);

  const activeTasks = useMemo(
    () => tasks.filter((t) => !t.trashed).sort(sortTasksChronologically),
    [tasks],
  );

  const pendingTasks = useMemo(
    () => activeTasks.filter((t) => !t.completed),
    [activeTasks],
  );

  const completedTasks = useMemo(
    () =>
      activeTasks
        .filter((t) => t.completed)
        .sort((a, b) => (b.completedAt || b.updatedAt).localeCompare(a.completedAt || a.updatedAt)),
    [activeTasks],
  );

  const favoriteTasks = useMemo(
    () => activeTasks.filter((t) => t.favorite),
    [activeTasks],
  );

  const trashedTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.trashed)
        .sort((a, b) => (b.trashedAt || b.updatedAt).localeCompare(a.trashedAt || a.updatedAt)),
    [tasks],
  );

  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const t of activeTasks) {
      if (t.category.trim()) set.add(t.category.trim());
    }
    return Array.from(set);
  }, [activeTasks]);

  const stats = useMemo(() => {
    const todayKey = getTodayKey();
    const weekEndKey = addDays(todayKey, 6);
    const todayAll = activeTasks.filter((t) => t.dueDate === todayKey);
    const todayPending = todayAll.filter((t) => !t.completed);
    const todayCompleted = todayAll.filter((t) => t.completed);
    const overdue = pendingTasks.filter((t) => t.dueDate < todayKey);
    const thisWeek = activeTasks.filter((t) => t.dueDate >= todayKey && t.dueDate <= weekEndKey);
    const thisWeekCompleted = thisWeek.filter((t) => t.completed).length;

    const totalCount = activeTasks.length;
    const completedCount = completedTasks.length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const todayRate = todayAll.length > 0 ? Math.round((todayCompleted.length / todayAll.length) * 100) : 0;

    return {
      todayAll,
      todayPending,
      todayCompleted,
      overdue,
      pendingCount: pendingTasks.length,
      completedCount,
      favoritesCount: favoriteTasks.length,
      trashedCount: trashedTasks.length,
      totalCount,
      thisWeekCount: thisWeek.length,
      thisWeekCompleted,
      completionRate,
      todayRate,
    };
  }, [activeTasks, pendingTasks, completedTasks, favoriteTasks, trashedTasks]);

  return {
    tasks,
    activeTasks,
    pendingTasks,
    completedTasks,
    favoriteTasks,
    trashedTasks,
    categories,
    stats,
    profile,
    settings,
    activeReminder,
    toastMessage,
    addTask,
    updateTask,
    toggleComplete,
    toggleFavorite,
    changeColor,
    duplicateTask,
    moveToTrash,
    restoreFromTrash,
    deletePermanently,
    emptyTrash,
    snoozeReminder,
    dismissReminder,
    updateProfile,
    updateSettings,
    exportBackup,
    importBackup,
    dismissToast: () => setToastMessage(null),
  };
}
