import { TaskColor, TaskPriority } from '../types';

export interface ColorStickerToken {
  id: TaskColor;
  label: string;
  hex: string;
  softBgLight: string;
  softBgDark: string;
  textLight: string;
  textDark: string;
  ring: string;
}

export const COLOR_STICKERS: ColorStickerToken[] = [
  {
    id: 'purple',
    label: 'Roxo',
    hex: '#8252D8',
    softBgLight: 'bg-[#8252D8]/12',
    softBgDark: 'dark:bg-[#B99AF5]/18',
    textLight: 'text-[#6A3EC0]',
    textDark: 'dark:text-[#B99AF5]',
    ring: 'ring-[#8252D8]',
  },
  {
    id: 'blue',
    label: 'Azul',
    hex: '#2563EB',
    softBgLight: 'bg-blue-600/10',
    softBgDark: 'dark:bg-blue-400/15',
    textLight: 'text-blue-700',
    textDark: 'dark:text-blue-300',
    ring: 'ring-blue-600',
  },
  {
    id: 'green',
    label: 'Verde',
    hex: '#16A34A',
    softBgLight: 'bg-green-600/10',
    softBgDark: 'dark:bg-green-400/15',
    textLight: 'text-green-700',
    textDark: 'dark:text-green-300',
    ring: 'ring-green-600',
  },
  {
    id: 'yellow',
    label: 'Amarelo',
    hex: '#CA8A04',
    softBgLight: 'bg-yellow-500/14',
    softBgDark: 'dark:bg-yellow-400/15',
    textLight: 'text-yellow-800',
    textDark: 'dark:text-yellow-300',
    ring: 'ring-yellow-500',
  },
  {
    id: 'orange',
    label: 'Laranja',
    hex: '#EA580C',
    softBgLight: 'bg-orange-600/10',
    softBgDark: 'dark:bg-orange-400/15',
    textLight: 'text-orange-700',
    textDark: 'dark:text-orange-300',
    ring: 'ring-orange-600',
  },
  {
    id: 'red',
    label: 'Vermelho',
    hex: '#DC2626',
    softBgLight: 'bg-red-600/10',
    softBgDark: 'dark:bg-red-400/15',
    textLight: 'text-red-700',
    textDark: 'dark:text-red-300',
    ring: 'ring-red-600',
  },
  {
    id: 'pink',
    label: 'Rosa',
    hex: '#DB2777',
    softBgLight: 'bg-pink-600/10',
    softBgDark: 'dark:bg-pink-400/15',
    textLight: 'text-pink-700',
    textDark: 'dark:text-pink-300',
    ring: 'ring-pink-600',
  },
  {
    id: 'gray',
    label: 'Cinza',
    hex: '#85818E',
    softBgLight: 'bg-[#85818E]/14',
    softBgDark: 'dark:bg-[#85818E]/22',
    textLight: 'text-[#5A5663]',
    textDark: 'dark:text-[#CFCBD6]',
    ring: 'ring-[#85818E]',
  },
];

export const COLOR_STICKER_MAP: Record<TaskColor, ColorStickerToken> = COLOR_STICKERS.reduce(
  (acc, token) => {
    acc[token.id] = token;
    return acc;
  },
  {} as Record<TaskColor, ColorStickerToken>,
);

export interface PriorityMeta {
  id: TaskPriority;
  label: string;
  shortLabel: string;
  textClass: string;
}

export const PRIORITIES: PriorityMeta[] = [
  { id: 'low', label: 'Baixa', shortLabel: 'Baixa', textClass: 'text-[#85818E] dark:text-[#A9A5B2]' },
  { id: 'medium', label: 'Média', shortLabel: 'Média', textClass: 'text-[#6A3EC0] dark:text-[#B99AF5]' },
  { id: 'high', label: 'Alta', shortLabel: 'Alta', textClass: 'text-orange-700 dark:text-orange-400' },
  { id: 'urgent', label: 'Urgente', shortLabel: 'Urgente', textClass: 'text-red-600 dark:text-red-400' },
];

export const PRIORITY_MAP: Record<TaskPriority, PriorityMeta> = PRIORITIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<TaskPriority, PriorityMeta>,
);

export const DEFAULT_CATEGORIES = [
  'Pessoal',
  'Trabalho',
  'Estudos',
  'Saúde',
  'Finanças',
  'Projetos',
];
