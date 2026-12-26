import { AppSettings, Task, UserProfile } from '../types';
import { createSeedTasks, DEFAULT_USER_PROFILE } from '../data/seedTasks';

const TASKS_KEY = 'agendapro_tasks_v1';
const PROFILE_KEY = 'agendapro_profile_v1';
const SETTINGS_KEY = 'agendapro_settings_v1';
const INITIALIZED_KEY = 'agendapro_initialized_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  notificationsEnabled: true,
  defaultColor: 'purple',
  defaultPriority: 'medium',
  defaultCategory: 'Pessoal',
};

function safeReadJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function sanitizeTask(raw: Partial<Task>, fallbackId: string): Task | null {
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!title) return null;
  const nowIso = new Date().toISOString();
  const validColors = ['purple', 'blue', 'green', 'yellow', 'orange', 'red', 'pink', 'gray'];
  const validPriorities = ['low', 'medium', 'high', 'urgent'];

  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : fallbackId,
    title,
    description: typeof raw.description === 'string' ? raw.description : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : nowIso,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : nowIso,
    dueDate: typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : nowIso.slice(0, 10),
    dueTime: typeof raw.dueTime === 'string' ? raw.dueTime : '',
    priority: validPriorities.includes(String(raw.priority)) ? (raw.priority as Task['priority']) : 'medium',
    color: validColors.includes(String(raw.color)) ? (raw.color as Task['color']) : 'purple',
    category: typeof raw.category === 'string' ? raw.category : 'Pessoal',
    completed: Boolean(raw.completed),
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : null,
    favorite: Boolean(raw.favorite),
    trashed: Boolean(raw.trashed),
    trashedAt: typeof raw.trashedAt === 'string' ? raw.trashedAt : null,
    reminderEnabled: Boolean(raw.reminderEnabled),
    reminderDate: typeof raw.reminderDate === 'string' ? raw.reminderDate : '',
    reminderTime: typeof raw.reminderTime === 'string' ? raw.reminderTime : '',
    reminderNotifiedAt: typeof raw.reminderNotifiedAt === 'string' ? raw.reminderNotifiedAt : null,
  };
}

export const taskRepository = {
  loadAll(): Task[] {
    const initialized = localStorage.getItem(INITIALIZED_KEY) === '1';
    if (!initialized) {
      const seeds = createSeedTasks();
      safeWriteJson(TASKS_KEY, seeds);
      localStorage.setItem(INITIALIZED_KEY, '1');
      return seeds;
    }
    const stored = safeReadJson<Task[]>(TASKS_KEY);
    if (!Array.isArray(stored)) return [];
    return stored
      .map((item, idx) => sanitizeTask(item, `task_recovered_${idx}`))
      .filter((item): item is Task => item !== null);
  },

  saveAll(tasks: Task[]): boolean {
    localStorage.setItem(INITIALIZED_KEY, '1');
    return safeWriteJson(TASKS_KEY, tasks);
  },

  exportPayload(tasks: Task[], profile: UserProfile, settings: AppSettings): string {
    return JSON.stringify(
      {
        app: 'AgendaPro AI',
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        profile,
        settings,
        tasks,
      },
      null,
      2,
    );
  },

  parseImportPayload(rawJson: string): {
    tasks: Task[];
    profile?: Partial<UserProfile>;
    settings?: Partial<AppSettings>;
  } | null {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed.tasks)
          ? parsed.tasks
          : null;
      if (!list) return null;

      const tasks = list
        .map((item, idx) => sanitizeTask(item as Partial<Task>, `task_imp_${Date.now()}_${idx}`))
        .filter((item): item is Task => item !== null);

      const profile =
        parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.profile && typeof parsed.profile === 'object'
          ? (parsed.profile as Partial<UserProfile>)
          : undefined;
      const settings =
        parsed && typeof parsed === 'object' && !Array.isArray(parsed) && parsed.settings && typeof parsed.settings === 'object'
          ? (parsed.settings as Partial<AppSettings>)
          : undefined;

      return { tasks, profile, settings };
    } catch {
      return null;
    }
  },
};

export const profileRepository = {
  load(): UserProfile {
    const stored = safeReadJson<UserProfile>(PROFILE_KEY);
    if (!stored || typeof stored.name !== 'string') {
      return { ...DEFAULT_USER_PROFILE };
    }
    return {
      name: stored.name.trim() || DEFAULT_USER_PROFILE.name,
      email: typeof stored.email === 'string' ? stored.email.trim() : DEFAULT_USER_PROFILE.email,
      role: typeof stored.role === 'string' ? stored.role.trim() : DEFAULT_USER_PROFILE.role,
      avatarUrl: stored.avatarUrl === null || typeof stored.avatarUrl === 'string' ? stored.avatarUrl : DEFAULT_USER_PROFILE.avatarUrl,
    };
  },

  save(profile: UserProfile): boolean {
    return safeWriteJson(PROFILE_KEY, profile);
  },
};

export const settingsRepository = {
  load(): AppSettings {
    const stored = safeReadJson<Partial<AppSettings>>(SETTINGS_KEY);
    if (!stored) return { ...DEFAULT_SETTINGS };
    return {
      notificationsEnabled:
        typeof stored.notificationsEnabled === 'boolean'
          ? stored.notificationsEnabled
          : DEFAULT_SETTINGS.notificationsEnabled,
      defaultColor: stored.defaultColor || DEFAULT_SETTINGS.defaultColor,
      defaultPriority: stored.defaultPriority || DEFAULT_SETTINGS.defaultPriority,
      defaultCategory: stored.defaultCategory || DEFAULT_SETTINGS.defaultCategory,
    };
  },

  save(settings: AppSettings): boolean {
    return safeWriteJson(SETTINGS_KEY, settings);
  },
};
