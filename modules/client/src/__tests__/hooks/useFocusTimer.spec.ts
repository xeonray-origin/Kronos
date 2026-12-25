import { renderHook, act } from '@testing-library/react';
import { useFocusTimer } from '@/hooks/useFocusTimer';

const advance = (seconds: number) => act(() => jest.advanceTimersByTime(seconds * 1000));

function setup() {
  const onSessionEnd = jest.fn();
  const { result } = renderHook(() => useFocusTimer({ onSessionEnd }));
  return { result, onSessionEnd };
}

describe('useFocusTimer', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('logs the full duration once when a task session completes', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.startTask('1'));
    advance(1500);
    advance(10);
    act(() => result.current.clear());

    expect(onSessionEnd.mock.calls).toEqual([['1', 1500]]);
  });

  it('logs a manual stop only when more than a minute has elapsed', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.startTask('1'));
    advance(60);
    act(() => result.current.clear());
    expect(onSessionEnd).not.toHaveBeenCalled();

    act(() => result.current.startTask('1'));
    advance(61);
    act(() => result.current.clear());
    expect(onSessionEnd.mock.calls).toEqual([['1', 61]]);
  });

  it('excludes paused time and resumes the same task', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.startTask('1'));
    advance(100);
    act(() => result.current.pause());
    advance(500);
    act(() => result.current.startTask('1'));
    advance(20);
    act(() => result.current.startTask('1'));
    act(() => result.current.clear());

    expect(onSessionEnd.mock.calls).toEqual([['1', 120]]);
  });

  it('logs the previous task and restarts when another task is started', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.startTask('1'));
    advance(90);
    act(() => result.current.startTask('2'));

    expect(onSessionEnd.mock.calls).toEqual([['1', 90]]);
    expect(result.current.taskId).toBe('2');
    expect(result.current.timeLeft).toBe(1500);
  });

  it('does not log a session that is not bound to a task', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.start());
    advance(1500);

    expect(onSessionEnd).not.toHaveBeenCalled();
  });

  it('completes by wall clock when interval ticks were throttled', () => {
    const { result, onSessionEnd } = setup();

    act(() => result.current.startTask('1'));
    jest.setSystemTime(Date.now() + 1500 * 1000);
    act(() => result.current.pause());

    expect(onSessionEnd.mock.calls).toEqual([['1', 1500]]);
    expect(result.current.timeLeft).toBe(0);
  });
});
