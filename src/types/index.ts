export type TaskColor =
  | 'purple'
  | 'blue'
  | 'green'
  | 'yellow'
  | 'orange'
  | 'red'
  | 'pink'
  | 'gray';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  notes: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm or ""
  priority: TaskPriority;
  color: TaskColor;
  category: string;
  completed: boolean;
  completedAt: string | null;
  favorite: boolean;
  trashed: boolean;
  trashedAt: string | null;
  reminderEnabled: boolean;
  reminderDate: string; // YYYY-MM-DD or ""
  reminderTime: string; // HH:mm or ""
  reminderNotifiedAt: string | null;
}

export interface TaskInput {
  title: string;
  description: string;
  notes: string;
  dueDate: string;
  dueTime: string;
  priority: TaskPriority;
  color: TaskColor;
  category: string;
  favorite: boolean;
  reminderEnabled: boolean;
  reminderDate: string;
  reminderTime: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
}

export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'favorites'
  | 'completed'
  | 'trash'
  | 'about';

export type TasksViewMode = 'list' | 'week' | 'month' | 'year';

export type ThemeMode = 'light' | 'dark';

export interface AppSettings {
  notificationsEnabled: boolean;
  defaultColor: TaskColor;
  defaultPriority: TaskPriority;
  defaultCategory: string;
}

export interface TaskFilters {
  query: string;
  color: TaskColor | 'all';
  priority: TaskPriority | 'all';
  category: string | 'all';
}

export interface ActiveReminder {
  taskId: string;
  title: string;
  dueDate: string;
  dueTime: string;
  color: TaskColor;
  triggeredAt: string;
}
