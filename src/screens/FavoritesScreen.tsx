import { useMemo } from 'react';
import { Star } from 'lucide-react';
import { Task, TaskColor } from '../types';
import { TaskRow } from '../components/TaskRow';

interface FavoritesScreenProps {
  favoriteTasks: Task[];
  searchQuery: string;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
}

export function FavoritesScreen({
  favoriteTasks,
  searchQuery,
  onToggleComplete,
  onToggleFavorite,
  onEditTask,
  onDuplicateTask,
  onChangeColor,
  onMoveToTrash,
}: FavoritesScreenProps) {
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return favoriteTasks;
    return favoriteTasks.filter((t) =>
      `${t.title} ${t.description} ${t.notes} ${t.category}`.toLowerCase().includes(q),
    );
  }, [favoriteTasks, searchQuery]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      <div>
        <h2 className="font-display font-bold text-xl sm:text-2xl text-[#17151D] dark:text-white">
          Tarefas favoritas
        </h2>
        <p className="mt-1 text-sm text-[#686472] dark:text-[#ABA7B5]">
          As alterações feitas aqui refletem diretamente na agenda principal, sem criar cópias.
        </p>
      </div>

      {filtered.length > 0 ? (
        <div className="space-y-2.5">
          {filtered.map((task) => (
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
        <div className="rounded-2xl border border-dashed border-[#D7D2E2] dark:border-[#3A344B] bg-white/60 dark:bg-[#201D28]/60 px-6 py-12 text-center">
          <Star className="w-8 h-8 text-[#8252D8] dark:text-[#B99AF5] mx-auto mb-3 opacity-80" />
          <p className="text-sm font-medium text-[#17151D] dark:text-white">
            {searchQuery.trim()
              ? 'Nenhum favorito encontrado para essa busca'
              : 'Nenhuma tarefa favorita ainda'}
          </p>
          <p className="mt-1 text-xs text-[#85818E] dark:text-[#9E99AA]">
            Toque na estrela de qualquer tarefa para destacá-la aqui.
          </p>
        </div>
      )}
    </div>
  );
}
