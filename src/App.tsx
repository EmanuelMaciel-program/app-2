import { useState } from 'react';
import { Plus } from 'lucide-react';
import { NavSection, Task, TaskFilters, TaskInput } from './types';
import { useTheme } from './hooks/useTheme';
import { useAgendaStore } from './hooks/useAgendaStore';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TaskModal } from './components/TaskModal';
import { ProfileModal } from './components/ProfileModal';
import { ReminderToast } from './components/ReminderToast';
import { DashboardScreen } from './screens/DashboardScreen';
import { TasksScreen } from './screens/TasksScreen';
import { FavoritesScreen } from './screens/FavoritesScreen';
import { CompletedScreen } from './screens/CompletedScreen';
import { TrashScreen } from './screens/TrashScreen';
import { AboutScreen } from './screens/AboutScreen';

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const store = useAgendaStore();

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalInitialDate, setModalInitialDate] = useState<string | undefined>(undefined);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>({
    query: '',
    color: 'all',
    priority: 'all',
    category: 'all',
  });

  const openCreateModal = (dateKey?: string) => {
    setEditingTask(null);
    setModalInitialDate(dateKey);
    setTaskModalOpen(true);
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setModalInitialDate(undefined);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (input: TaskInput, existingId?: string) => {
    if (existingId) {
      store.updateTask(existingId, input);
    } else {
      store.addTask(input);
    }
  };

  const showTopSearch =
    activeSection === 'tasks' || activeSection === 'favorites' || activeSection === 'completed';

  return (
    <div className="min-h-screen flex bg-[#F8F7FA] dark:bg-[#17151D] text-[#17151D] dark:text-white">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        profile={store.profile}
        onEditProfile={() => setProfileModalOpen(true)}
        onQuickCreate={() => openCreateModal()}
        theme={theme}
        onToggleTheme={toggleTheme}
        counts={{
          pending: store.stats.pendingCount,
          favorites: store.stats.favoritesCount,
          completed: store.stats.completedCount,
          trashed: store.stats.trashedCount,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopBar
          activeSection={activeSection}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          searchQuery={filters.query}
          onSearchChange={(query) => setFilters((prev) => ({ ...prev, query }))}
          showSearch={showTopSearch}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <main className="flex-1 pb-24">
          {activeSection === 'dashboard' && (
            <DashboardScreen
              profile={store.profile}
              activeTasks={store.activeTasks}
              stats={store.stats}
              onNavigate={setActiveSection}
              onCreateTask={openCreateModal}
              onToggleComplete={store.toggleComplete}
              onToggleFavorite={store.toggleFavorite}
              onEditTask={openEditModal}
              onDuplicateTask={store.duplicateTask}
              onChangeColor={store.changeColor}
              onMoveToTrash={store.moveToTrash}
            />
          )}

          {activeSection === 'tasks' && (
            <TasksScreen
              activeTasks={store.activeTasks}
              categories={store.categories}
              filters={filters}
              onFiltersChange={setFilters}
              onCreateTask={openCreateModal}
              onToggleComplete={store.toggleComplete}
              onToggleFavorite={store.toggleFavorite}
              onEditTask={openEditModal}
              onDuplicateTask={store.duplicateTask}
              onChangeColor={store.changeColor}
              onMoveToTrash={store.moveToTrash}
            />
          )}

          {activeSection === 'favorites' && (
            <FavoritesScreen
              favoriteTasks={store.favoriteTasks}
              searchQuery={filters.query}
              onToggleComplete={store.toggleComplete}
              onToggleFavorite={store.toggleFavorite}
              onEditTask={openEditModal}
              onDuplicateTask={store.duplicateTask}
              onChangeColor={store.changeColor}
              onMoveToTrash={store.moveToTrash}
            />
          )}

          {activeSection === 'completed' && (
            <CompletedScreen
              completedTasks={store.completedTasks}
              searchQuery={filters.query}
              onToggleComplete={store.toggleComplete}
              onToggleFavorite={store.toggleFavorite}
              onEditTask={openEditModal}
              onDuplicateTask={store.duplicateTask}
              onChangeColor={store.changeColor}
              onMoveToTrash={store.moveToTrash}
            />
          )}

          {activeSection === 'trash' && (
            <TrashScreen
              trashedTasks={store.trashedTasks}
              onRestore={store.restoreFromTrash}
              onDeletePermanently={store.deletePermanently}
              onEmptyTrash={store.emptyTrash}
              onToggleComplete={store.toggleComplete}
              onToggleFavorite={store.toggleFavorite}
              onEditTask={openEditModal}
              onDuplicateTask={store.duplicateTask}
              onChangeColor={store.changeColor}
              onMoveToTrash={store.moveToTrash}
            />
          )}

          {activeSection === 'about' && (
            <AboutScreen
              settings={store.settings}
              onUpdateSettings={store.updateSettings}
              onExportBackup={store.exportBackup}
              onImportBackup={store.importBackup}
            />
          )}
        </main>
      </div>

      {/* Floating Action Button (+) */}
      {activeSection !== 'about' && activeSection !== 'trash' && (
        <button
          type="button"
          onClick={() => openCreateModal()}
          aria-label="Adicionar nova tarefa"
          className="fixed bottom-6 right-5 sm:right-7 z-30 w-14 h-14 rounded-2xl bg-[#8252D8] hover:bg-[#7142C6] text-white shadow-lg shadow-[#8252D8]/25 flex items-center justify-center transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8252D8]"
        >
          <Plus className="w-6 h-6 stroke-[2.4]" />
        </button>
      )}

      {/* Task create / edit modal */}
      <TaskModal
        open={taskModalOpen}
        editingTask={editingTask}
        initialDate={modalInitialDate}
        defaultColor={store.settings.defaultColor}
        defaultPriority={store.settings.defaultPriority}
        defaultCategory={store.settings.defaultCategory}
        categories={store.categories}
        onClose={() => setTaskModalOpen(false)}
        onSave={handleSaveTask}
        onDuplicate={store.duplicateTask}
        onMoveToTrash={store.moveToTrash}
      />

      {/* Profile editor modal */}
      <ProfileModal
        open={profileModalOpen}
        profile={store.profile}
        onClose={() => setProfileModalOpen(false)}
        onSave={store.updateProfile}
      />

      {/* Active reminders & action toasts */}
      <ReminderToast
        reminder={store.activeReminder}
        toastMessage={store.toastMessage}
        onCompleteReminder={store.toggleComplete}
        onSnoozeReminder={store.snoozeReminder}
        onDismissReminder={store.dismissReminder}
        onDismissToast={store.dismissToast}
      />
    </div>
  );
}
