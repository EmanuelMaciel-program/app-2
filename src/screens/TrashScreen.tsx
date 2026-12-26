import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Task, TaskColor } from '../types';
import { TaskRow } from '../components/TaskRow';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface TrashScreenProps {
  trashedTasks: Task[];
  onRestore: (id: string) => void;
  onDeletePermanently: (id: string) => void;
  onEmptyTrash: () => void;
  onToggleComplete: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDuplicateTask: (id: string) => void;
  onChangeColor: (id: string, color: TaskColor) => void;
  onMoveToTrash: (id: string) => void;
}

export function TrashScreen({
  trashedTasks,
  onRestore,
  onDeletePermanently,
  onEmptyTrash,
  onToggleComplete,
  onToggleFavorite,
  onEditTask,
  onDuplicateTask,
  onChangeColor,
  onMoveToTrash,
}: TrashScreenProps) {
  const [confirmEmpty, setConfirmEmpty] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#17151D] dark:text-white">
            Lixeira
          </h2>
          <p className="mt-1 text-sm text-[#686472] dark:text-[#ABA7B5]">
            Restaure tarefas excluídas por engano ou remova-as definitivamente.
          </p>
        </div>

        {trashedTasks.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmEmpty(true)}
            className="self-start sm:self-auto min-h-[40px] px-4 rounded-xl border border-red-200 dark:border-red-500/30 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4" />
            Esvaziar lixeira
          </button>
        )}
      </div>

      {trashedTasks.length > 0 ? (
        <div className="space-y-2.5">
          {trashedTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              isTrashView
              onToggleComplete={onToggleComplete}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEditTask}
              onDuplicate={onDuplicateTask}
              onChangeColor={onChangeColor}
              onMoveToTrash={onMoveToTrash}
              onRestore={onRestore}
              onDeletePermanently={(id) => setPendingDeleteId(id)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#D7D2E2] dark:border-[#3A344B] bg-white/60 dark:bg-[#201D28]/60 px-6 py-12 text-center">
          <Trash2 className="w-8 h-8 text-[#85818E] mx-auto mb-3 opacity-70" />
          <p className="text-sm font-medium text-[#17151D] dark:text-white">
            A lixeira está vazia
          </p>
          <p className="mt-1 text-xs text-[#85818E] dark:text-[#9E99AA]">
            Itens movidos para a lixeira aparecerão aqui antes da exclusão definitiva.
          </p>
        </div>
      )}

      <ConfirmDialog
        open={confirmEmpty}
        title="Esvaziar lixeira?"
        description="Todas as tarefas na lixeira serão excluídas permanentemente e não poderão ser recuperadas."
        confirmLabel="Esvaziar"
        destructive
        onConfirm={onEmptyTrash}
        onCancel={() => setConfirmEmpty(false)}
      />

      <ConfirmDialog
        open={pendingDeleteId !== null}
        title="Excluir tarefa permanentemente?"
        description="Esta ação remove o registro do armazenamento local de forma definitiva."
        confirmLabel="Excluir"
        destructive
        onConfirm={() => {
          if (pendingDeleteId) onDeletePermanently(pendingDeleteId);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
}
