import React from 'react';
import { renderHook, act } from '@testing-library/react';
import { Provider } from 'react-redux';
import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { taskSlice } from '@/store/slice/task.slice';
import { authSlice } from '@/store/slice/auth.slice';
import { TaskStatus, type ITasksState } from '@/types';
import { useTasks, DELETE_UNDO_MS } from '@/hooks/useTasks';

jest.mock('@/api/task.api');
import { createTask, deleteTask, getTasks, logTime, updateTask } from '@/api/task.api';

const MOCK_TASK = { id: '1', title: 'Task', userId: 'u1', status: TaskStatus.BACKLOG };
const DONE_TASK = { id: '9', title: 'Done', userId: 'u1', status: TaskStatus.DONE };
const CREATED_TASK = { id: '2', title: 'New task', userId: 'u1', status: TaskStatus.BACKLOG };

function makeWrapper(tasksState?: Partial<ITasksState>) {
  const store = configureStore({
    reducer: combineReducers({ tasks: taskSlice.reducer, auth: authSlice.reducer }),
    preloadedState: tasksState
      ? { tasks: { items: [], status: 'idle', error: null, activeLabel: null, ...tasksState } }
      : undefined,
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(Provider, { store, children });
}

describe('useTasks', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('returns tasks from the store', () => {
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });
    expect(result.current.tasks).toEqual([MOCK_TASK]);
  });

  it('returns the error from the store', () => {
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ error: 'Something went wrong' }),
    });
    expect(result.current.error).toBe('Something went wrong');
  });

  it('fetches tasks and stores them when the API returns data', async () => {
    (getTasks as jest.Mock).mockResolvedValue([MOCK_TASK]);
    const { result } = renderHook(() => useTasks(), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.fetchTasks();
    });
    expect(getTasks).toHaveBeenCalled();
    expect(result.current.tasks).toEqual([MOCK_TASK]);
  });

  it('does not store tasks when the API returns no data', async () => {
    (getTasks as jest.Mock).mockResolvedValue(undefined);
    const { result } = renderHook(() => useTasks(), { wrapper: makeWrapper() });
    await act(async () => {
      await result.current.fetchTasks();
    });
    expect(getTasks).toHaveBeenCalled();
    expect(result.current.tasks).toEqual([]);
  });

  it('clears tasks when fetching fails', async () => {
    (getTasks as jest.Mock).mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await result.current.fetchTasks();
    });

    expect(result.current.tasks).toEqual([]);
    expect(result.current.apiStatus).toBe('error');
  });

  it('creates a task and appends it to the store', async () => {
    (createTask as jest.Mock).mockResolvedValue(CREATED_TASK);
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await result.current.createTask({ title: 'New task' });
    });

    expect(createTask).toHaveBeenCalledWith({ title: 'New task' });
    expect(result.current.tasks).toEqual([MOCK_TASK, CREATED_TASK]);
  });

  it('rethrows and leaves the store untouched when creating fails', async () => {
    (createTask as jest.Mock).mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await expect(result.current.createTask({ title: 'New task' })).rejects.toThrow(
        'Network error',
      );
    });

    expect(result.current.tasks).toEqual([MOCK_TASK]);
  });

  it('toggles a backlog task to done and reconciles with the API response', async () => {
    const canonical = { ...MOCK_TASK, status: TaskStatus.DONE, title: 'Task from server' };
    (updateTask as jest.Mock).mockResolvedValue(canonical);
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await result.current.toggleTaskStatus('1');
    });

    expect(updateTask).toHaveBeenCalledWith('1', { status: TaskStatus.DONE });
    expect(result.current.tasks).toEqual([canonical]);
  });

  it('toggles a done task back to backlog', async () => {
    (updateTask as jest.Mock).mockResolvedValue({ ...DONE_TASK, status: TaskStatus.BACKLOG });
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [DONE_TASK] }),
    });

    await act(async () => {
      await result.current.toggleTaskStatus('9');
    });

    expect(updateTask).toHaveBeenCalledWith('9', { status: TaskStatus.BACKLOG });
    expect(result.current.tasks[0]!.status).toBe(TaskStatus.BACKLOG);
  });

  it('rolls back to the previous task when toggling fails', async () => {
    (updateTask as jest.Mock).mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await result.current.toggleTaskStatus('1');
    });

    expect(result.current.tasks).toEqual([MOCK_TASK]);
  });

  it('does nothing when toggling an unknown task id', async () => {
    const { result } = renderHook(() => useTasks(), {
      wrapper: makeWrapper({ items: [MOCK_TASK] }),
    });

    await act(async () => {
      await result.current.toggleTaskStatus('missing');
    });

    expect(updateTask).not.toHaveBeenCalled();
    expect(result.current.tasks).toEqual([MOCK_TASK]);
  });

  describe('logTime', () => {
    it('stores the task returned with its new time spent', async () => {
      const updated = { ...MOCK_TASK, timeSpentSeconds: 1500 };
      (logTime as jest.Mock).mockResolvedValue(updated);
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK] }),
      });

      await act(async () => {
        await result.current.logTime('1', 1500);
      });

      expect(logTime).toHaveBeenCalledWith('1', 1500);
      expect(result.current.tasks).toEqual([updated]);
    });

    it('leaves the store untouched when logging fails', async () => {
      (logTime as jest.Mock).mockRejectedValue(new Error('Network error'));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK] }),
      });

      await act(async () => {
        await result.current.logTime('1', 1500);
      });

      expect(result.current.tasks).toEqual([MOCK_TASK]);
    });
  });

  describe('editTask', () => {
    it('optimistically applies the edit, then stores the server response', async () => {
      const server = { ...MOCK_TASK, title: 'Edited', priority: 'HIGH' as const };
      let resolve!: (task: typeof server) => void;
      (updateTask as jest.Mock).mockReturnValue(new Promise((r) => (resolve = r)));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [{ ...MOCK_TASK, dueDate: '2026-01-01' }] }),
      });

      let pending!: Promise<void>;
      act(() => {
        pending = result.current.editTask('1', {
          title: 'Edited',
          priority: 'HIGH',
          dueDate: null,
        });
      });
      expect(result.current.tasks[0]).toMatchObject({
        title: 'Edited',
        priority: 'HIGH',
        dueDate: undefined,
      });

      await act(async () => {
        resolve(server);
        await pending;
      });

      expect(updateTask).toHaveBeenCalledWith('1', {
        title: 'Edited',
        priority: 'HIGH',
        dueDate: null,
      });
      expect(result.current.tasks).toEqual([server]);
    });

    it('clears priority when the input sets it to null', () => {
      (updateTask as jest.Mock).mockReturnValue(new Promise(() => undefined));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [{ ...MOCK_TASK, priority: 'LOW' }] }),
      });

      act(() => {
        void result.current.editTask('1', { priority: null });
      });

      expect(result.current.tasks[0]!.priority).toBeUndefined();
    });

    it('keeps existing dueDate and priority when the input omits them', async () => {
      const original = { ...MOCK_TASK, dueDate: '2026-01-01', priority: 'LOW' as const };
      (updateTask as jest.Mock).mockReturnValue(new Promise(() => undefined));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [original] }),
      });

      act(() => {
        void result.current.editTask('1', { title: 'Only title' });
      });

      expect(result.current.tasks[0]).toEqual({ ...original, title: 'Only title' });
    });

    it('rolls back and rethrows when the update fails', async () => {
      (updateTask as jest.Mock).mockRejectedValue(new Error('Network error'));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK] }),
      });

      await act(async () => {
        await expect(result.current.editTask('1', { title: 'Edited' })).rejects.toThrow(
          'Network error',
        );
      });

      expect(result.current.tasks).toEqual([MOCK_TASK]);
    });

    it('does nothing for an unknown task id', async () => {
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK] }),
      });

      await act(async () => {
        await result.current.editTask('missing', { title: 'x' });
      });

      expect(updateTask).not.toHaveBeenCalled();
    });
  });

  it('selects a label and clears it when the same label is selected again', () => {
    const { result } = renderHook(() => useTasks(), { wrapper: makeWrapper() });

    act(() => {
      result.current.selectLabel('frontend');
    });
    expect(result.current.activeLabel).toBe('frontend');

    act(() => {
      result.current.selectLabel('frontend');
    });
    expect(result.current.activeLabel).toBeNull();
  });

  describe('deleteTask', () => {
    const MOCK_TASK_2 = { id: '2', title: 'Second', userId: 'u1', status: TaskStatus.BACKLOG };

    beforeEach(() => jest.useFakeTimers());
    afterEach(() => jest.useRealTimers());

    it('removes the task optimistically and holds the API call until the undo window ends', async () => {
      (deleteTask as jest.Mock).mockResolvedValue(undefined);
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK, MOCK_TASK_2] }),
      });

      act(() => result.current.deleteTask('1'));

      expect(result.current.tasks).toEqual([MOCK_TASK_2]);
      expect(result.current.pendingDeletes).toEqual([{ id: '1', title: 'Task' }]);
      await act(async () => {
        await jest.advanceTimersByTimeAsync(DELETE_UNDO_MS - 1);
      });
      expect(deleteTask).not.toHaveBeenCalled();

      await act(async () => {
        await jest.advanceTimersByTimeAsync(1);
      });
      expect(deleteTask).toHaveBeenCalledWith('1');
      expect(result.current.pendingDeletes).toEqual([]);
      expect(result.current.tasks).toEqual([MOCK_TASK_2]);
    });

    it('restores the task at its original position and never calls the API when undone', async () => {
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK, MOCK_TASK_2] }),
      });

      act(() => result.current.deleteTask('1'));
      act(() => result.current.undoDelete('1'));
      await act(async () => {
        await jest.advanceTimersByTimeAsync(DELETE_UNDO_MS * 2);
      });

      expect(result.current.tasks).toEqual([MOCK_TASK, MOCK_TASK_2]);
      expect(result.current.pendingDeletes).toEqual([]);
      expect(deleteTask).not.toHaveBeenCalled();
    });

    it('rolls the task back when the API call fails', async () => {
      (deleteTask as jest.Mock).mockRejectedValue(new Error('Network error'));
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK, MOCK_TASK_2] }),
      });

      act(() => result.current.deleteTask('1'));
      await act(async () => {
        await jest.advanceTimersByTimeAsync(DELETE_UNDO_MS);
      });

      expect(result.current.tasks).toEqual([MOCK_TASK, MOCK_TASK_2]);
      expect(result.current.pendingDeletes).toEqual([]);
    });

    it('ignores unknown ids, repeat deletes and undo of a task that is not pending', async () => {
      (deleteTask as jest.Mock).mockResolvedValue(undefined);
      const { result } = renderHook(() => useTasks(), {
        wrapper: makeWrapper({ items: [MOCK_TASK] }),
      });

      act(() => result.current.deleteTask('missing'));
      act(() => result.current.undoDelete('1'));
      expect(result.current.tasks).toEqual([MOCK_TASK]);

      act(() => result.current.deleteTask('1'));
      act(() => result.current.deleteTask('1'));
      await act(async () => {
        await jest.advanceTimersByTimeAsync(DELETE_UNDO_MS);
      });
      expect(deleteTask).toHaveBeenCalledTimes(1);
    });
  });
});
