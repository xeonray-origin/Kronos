import { Topbar, CreateTaskModal, ErrorBoundary } from '@/components';
import { useEffect, useState } from 'react';
import './global.css';
import { AppRoutes } from './routes';
import { cn } from './lib/utils';
import { useAppSelector } from './store';
import { useTasks } from './hooks/useTasks';
import { useSidebar } from './hooks/useSidebar';

export default function App() {
  const [isDark, setDarkMode] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const isLoggedIn = useAppSelector((state) => state.auth.isLoggedIn);
  const { createTask } = useTasks();
  const { toggleSidebar } = useSidebar();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  return (
    <div className={cn(isDark ? 'dark' : 'light')}>
      <div className="flex h-dvh flex-col bg-background overflow-y-hidden">
        <Topbar
          onToggleTheme={setDarkMode}
          isDark={isDark}
          onToggleSidebar={toggleSidebar}
          onAddTask={() => setIsModalOpen(true)}
          isLoggedIn={isLoggedIn}
        />
        <CreateTaskModal
          open={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={async (task) => {
            await createTask(task);
          }}
        />
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </div>
    </div>
  );
}
