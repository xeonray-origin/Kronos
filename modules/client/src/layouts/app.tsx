import React, { useEffect, useState } from 'react';
import { CreateTaskModal, Sidebar, TaskList, Timer, TimerTaskCard, UndoToast } from '@/components';
import { useTasks } from '@/hooks/useTasks';
import { useFocusTimer } from '@/hooks/useFocusTimer';
import { useSidebar } from '@/hooks/useSidebar';
import type { ITask } from '@/types';

export default function AppLayout() {
  const {
    tasks,
    apiStatus,
    activeLabel,
    fetchTasks,
    toggleTaskStatus,
    editTask,
    logTime,
    deleteTask,
    undoDelete,
    pendingDeletes,
  } = useTasks();
  const { isSidebarOpen, closeSidebar } = useSidebar();
  const timer = useFocusTimer({ onSessionEnd: logTime });
  const [selectedTaskId, setSelectedTaskId] = useState<string | undefined>(undefined);

  const [editingTaskId, setEditingTaskId] = useState<string | undefined>(undefined);

  useEffect(() => {
    fetchTasks();
  }, []);

  const selectedTask: ITask | undefined = tasks.find((t) => t.id === selectedTaskId);

  const editingTask = tasks.find((t) => t.id === editingTaskId);

  const focusedTask = tasks.find((t) => t.id === timer.taskId);
  const isSelectedFocused = selectedTask !== undefined && selectedTask.id === timer.taskId;

  function handleSelectTimerTask(taskId: string) {
    setSelectedTaskId((current) => (current === taskId ? undefined : taskId));
  }

  return (
    <main className="flex min-h-0 flex-1 w-full">
      <div className="flex-none h-full">
        <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      </div>
      <div className="grow p-16">
        {apiStatus === 'error' ? (
          <p className="text-sm text-destructive text-center py-8">Couldn&apos;t load tasks</p>
        ) : (
          <TaskList
            tasks={tasks}
            activeLabel={activeLabel}
            onSelectTimerTask={handleSelectTimerTask}
            onToggleStatus={toggleTaskStatus}
            onDelete={deleteTask}
            onEdit={setEditingTaskId}
          />
        )}
      </div>
      <div
        className="hidden lg:block float-right h-full
      border min-w-sm pl-2 pt-5 justify-center mx-auto"
      >
        <div className="flex flex-col gap-6">
          <Timer
            timeLeft={timer.timeLeft}
            isRunning={timer.isRunning}
            taskTitle={focusedTask?.title}
            onStart={timer.start}
            onPause={timer.pause}
            onClear={timer.clear}
          />
          {selectedTask && (
            <TimerTaskCard
              task={selectedTask}
              isRunning={isSelectedFocused && timer.isRunning}
              isPaused={isSelectedFocused && !timer.isRunning}
              onStart={timer.startTask}
              onClose={() => setSelectedTaskId(undefined)}
            />
          )}
        </div>
      </div>
      {editingTask && (
        <CreateTaskModal
          key={editingTask.id}
          open
          task={editingTask}
          onClose={() => setEditingTaskId(undefined)}
          onSubmit={(input) => editTask(editingTask.id!, input)}
        />
      )}
      <UndoToast items={pendingDeletes} onUndo={undoDelete} />
    </main>
  );
}
