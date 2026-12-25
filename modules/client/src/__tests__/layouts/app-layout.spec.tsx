import { render, screen, fireEvent, within, act } from '@testing-library/react';
import AppLayout from '@/layouts/app';
import { TaskStatus, type ITask } from '@/types';

const MOCK_TASK: ITask = {
  id: '1',
  status: TaskStatus.BACKLOG,
  title: 'Review pull request #482',
  userId: 'u1',
};

const MOCK_TASK_2: ITask = {
  id: '2',
  status: TaskStatus.BACKLOG,
  title: 'Fix flaky test',
  userId: 'u1',
};

let mockTasks: ITask[] = [];
let mockStatus = 'idle';
let mockActiveLabel: string | null = null;
const mockDeleteTask = jest.fn();
const mockEditTask = jest.fn().mockResolvedValue(undefined);
const mockUndoDelete = jest.fn();
const mockLogTime = jest.fn();
let mockPendingDeletes: { id: string; title: string }[] = [];

jest.mock('@/hooks/useTasks', () => ({
  useTasks: () => ({
    tasks: mockTasks,
    apiStatus: mockStatus,
    error: null,
    activeLabel: mockActiveLabel,
    fetchTasks: jest.fn(),
    toggleTaskStatus: jest.fn(),
    editTask: mockEditTask,
    logTime: mockLogTime,
    deleteTask: mockDeleteTask,
    undoDelete: mockUndoDelete,
    pendingDeletes: mockPendingDeletes,
  }),
}));

let mockSidebarOpen = false;
const mockCloseSidebar = jest.fn();

jest.mock('@/hooks/useSidebar', () => ({
  useSidebar: () => ({
    isSidebarOpen: mockSidebarOpen,
    toggleSidebar: jest.fn(),
    closeSidebar: mockCloseSidebar,
  }),
}));

beforeEach(() => {
  mockSidebarOpen = false;
  mockCloseSidebar.mockClear();
  mockTasks = [];
  mockStatus = 'idle';
  mockActiveLabel = null;
  mockDeleteTask.mockClear();
  mockUndoDelete.mockClear();
  mockPendingDeletes = [];
});

describe('AppLayout edit', () => {
  it('opens a pre-filled modal from the task title and saves through editTask', async () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: MOCK_TASK.title }));
    expect(screen.getByPlaceholderText('Task title')).toHaveValue(MOCK_TASK.title);

    fireEvent.change(screen.getByPlaceholderText('Task title'), { target: { value: 'Renamed' } });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    });

    expect(mockEditTask).toHaveBeenCalledWith('1', expect.objectContaining({ title: 'Renamed' }));
    expect(screen.queryByText('Edit task')).not.toBeInTheDocument();
  });
});

describe('AppLayout delete', () => {
  it('deletes a task from its row and offers undo for pending deletes', () => {
    mockTasks = [MOCK_TASK];
    mockPendingDeletes = [{ id: '2', title: MOCK_TASK_2.title }];
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete task' }));
    expect(mockDeleteTask).toHaveBeenCalledWith('1');

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(mockUndoDelete).toHaveBeenCalledWith('2');
  });
});

describe('AppLayout', () => {
  it('keeps the sidebar off-screen below md until it is opened', () => {
    render(<AppLayout />);
    expect(screen.getByRole('complementary')).toHaveClass('-translate-x-full', 'md:translate-x-0');
  });

  it('renders tasks from the store in the task list', () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);
    expect(screen.getByText('Review pull request #482')).toBeInTheDocument();
  });

  it('renders a load failure message instead of the task list when fetching errored', () => {
    mockStatus = 'error';
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    expect(screen.getByText("Couldn't load tasks")).toBeInTheDocument();
    expect(screen.queryByText('Review pull request #482')).not.toBeInTheDocument();
  });

  it('renders the timer hidden below lg', () => {
    render(<AppLayout />);
    const timerWrapper = screen.getByText('25:00').closest('.hidden');
    expect(timerWrapper).toHaveClass('hidden', 'lg:block');
  });

  it('does not render the timer task card by default', () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);
    expect(screen.queryByText('No sub-tasks yet')).not.toBeInTheDocument();
  });

  it('shows the timer task card with task details when the clock icon is clicked', () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle task timer card' }));

    expect(screen.getByText('No sub-tasks yet')).toBeInTheDocument();
    expect(screen.getAllByText('Review pull request #482')).toHaveLength(2);
  });

  it('hides the timer task card when the same clock icon is clicked again', () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    const clockButton = screen.getByRole('button', { name: 'Toggle task timer card' });
    fireEvent.click(clockButton);
    fireEvent.click(clockButton);

    expect(screen.queryByText('No sub-tasks yet')).not.toBeInTheDocument();
  });

  it('switches the timer task card to a different task when another clock icon is clicked', () => {
    mockTasks = [MOCK_TASK, MOCK_TASK_2];
    render(<AppLayout />);

    const [firstClockButton, secondClockButton] = screen.getAllByRole('button', {
      name: 'Toggle task timer card',
    });
    fireEvent.click(firstClockButton!);
    fireEvent.click(secondClockButton!);

    expect(screen.getAllByText('Fix flaky test')).toHaveLength(2);
    expect(screen.getAllByText('Review pull request #482')).toHaveLength(1);
  });

  it('closes the timer task card when its close (X) button is clicked', () => {
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle task timer card' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close task timer card' }));

    expect(screen.queryByText('No sub-tasks yet')).not.toBeInTheDocument();
  });

  it('renders only the active label section when a label is selected', () => {
    mockTasks = [
      { ...MOCK_TASK, labels: ['frontend'] },
      { ...MOCK_TASK_2, labels: ['backend'] },
    ];
    mockActiveLabel = 'frontend';
    render(<AppLayout />);

    expect(screen.getByText('Review pull request #482')).toBeInTheDocument();
    expect(screen.queryByText('Fix flaky test')).not.toBeInTheDocument();
  });
});

describe('AppLayout focus session', () => {
  afterEach(() => jest.useRealTimers());

  it('binds the timer to the task started from its card and logs the finished session', () => {
    jest.useFakeTimers();
    mockTasks = [MOCK_TASK];
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle task timer card' }));
    fireEvent.click(screen.getByRole('button', { name: 'Start focus' }));
    expect(screen.getByText(`Focusing on: ${MOCK_TASK.title}`)).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(25 * 60 * 1000);
    });

    expect(mockLogTime).toHaveBeenCalledWith('1', 1500);
  });
});

describe('AppLayout sidebar', () => {
  it('passes the open state and close handler to the sidebar', () => {
    mockSidebarOpen = true;
    render(<AppLayout />);

    fireEvent.click(screen.getByRole('button', { name: 'Close sidebar' }));
    expect(mockCloseSidebar).toHaveBeenCalledTimes(1);
  });
});
