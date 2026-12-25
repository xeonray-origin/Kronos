import { useEffect, useRef, useState } from 'react';

const MIN_STOPPED_SESSION_SECONDS = 60;

interface FocusTimerOptions {
  initialMinutes?: number;
  onSessionEnd?: (taskId: string, durationSeconds: number) => void;
}

export function useFocusTimer({ initialMinutes = 25, onSessionEnd }: FocusTimerOptions) {
  const duration = initialMinutes * 60;
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isRunning, setIsRunning] = useState(false);
  const [taskId, setTaskId] = useState<string | undefined>(undefined);
  const deadlineRef = useRef(0);
  const onSessionEndRef = useRef(onSessionEnd);

  useEffect(() => {
    onSessionEndRef.current = onSessionEnd;
  });

  const secondsToDeadline = () => Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));

  const run = (seconds: number) => {
    deadlineRef.current = Date.now() + seconds * 1000;
    setTimeLeft(seconds);
    setIsRunning(true);
  };

  const complete = () => {
    setTimeLeft(0);
    setIsRunning(false);
    setTaskId(undefined);
    if (taskId) onSessionEndRef.current?.(taskId, duration);
  };

  const stopSession = () => {
    const elapsed = duration - (isRunning ? secondsToDeadline() : timeLeft);
    if (taskId && elapsed > MIN_STOPPED_SESSION_SECONDS) {
      onSessionEndRef.current?.(taskId, elapsed);
    }
  };

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      const remaining = secondsToDeadline();
      if (remaining > 0) {
        setTimeLeft(remaining);
        return;
      }
      clearInterval(id);
      complete();
    }, 250);
    return () => clearInterval(id);
  }, [isRunning, taskId]);

  const start = () => {
    if (isRunning || timeLeft === 0) return;
    run(timeLeft);
  };

  const startTask = (id: string) => {
    if (id === taskId) {
      start();
      return;
    }
    stopSession();
    setTaskId(id);
    run(duration);
  };

  const pause = () => {
    const remaining = secondsToDeadline();
    if (remaining === 0) {
      complete();
      return;
    }
    setTimeLeft(remaining);
    setIsRunning(false);
  };

  const clear = () => {
    stopSession();
    setTaskId(undefined);
    setTimeLeft(duration);
    setIsRunning(false);
  };

  return { timeLeft, isRunning, taskId, start, startTask, pause, clear };
}
