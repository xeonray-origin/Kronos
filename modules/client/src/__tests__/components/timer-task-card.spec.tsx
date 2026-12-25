import { render, screen, fireEvent } from '@testing-library/react';
import { TimerTaskCard } from '@/components';
import { TaskStatus, type ITask } from '@/types';

const TASK: ITask = {
  id: '1',
  status: TaskStatus.BACKLOG,
  title: 'Write docs',
  description: 'Cover the API',
  userId: 'u1',
};

describe('TimerTaskCard', () => {
  it('renders task title, description, and sub-tasks empty state', () => {
    render(<TimerTaskCard task={TASK} onStart={jest.fn()} onClose={jest.fn()} />);

    expect(screen.getByText('Write docs')).toBeInTheDocument();
    expect(screen.getByText('Cover the API')).toBeInTheDocument();
    expect(screen.getByText('No sub-tasks yet')).toBeInTheDocument();
  });

  it('omits description when not provided', () => {
    render(
      <TimerTaskCard
        task={{ ...TASK, description: undefined }}
        onStart={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(screen.queryByText('Cover the API')).not.toBeInTheDocument();
  });

  it('calls onClose when the close button is clicked', () => {
    const onClose = jest.fn();
    render(<TimerTaskCard task={TASK} onStart={jest.fn()} onClose={onClose} />);

    fireEvent.click(screen.getByRole('button', { name: 'Close task timer card' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('starts focus for the task and shows the time already spent', () => {
    const onStart = jest.fn();
    render(
      <TimerTaskCard
        task={{ ...TASK, timeSpentSeconds: 3900 }}
        onStart={onStart}
        onClose={jest.fn()}
      />,
    );

    expect(screen.getByText('Time spent: 1h 5m')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start focus' }));
    expect(onStart).toHaveBeenCalledWith('1');
  });

  it('reflects whether the task session is running or paused', () => {
    const { rerender } = render(
      <TimerTaskCard task={TASK} isRunning onStart={jest.fn()} onClose={jest.fn()} />,
    );
    expect(screen.getByRole('button', { name: 'Focusing' })).toBeDisabled();

    rerender(<TimerTaskCard task={TASK} isPaused onStart={jest.fn()} onClose={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Resume focus' })).toBeEnabled();
  });
});
