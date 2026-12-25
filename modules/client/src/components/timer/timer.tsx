import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/base/button';
import { cn } from '@/lib/utils';
import type { TimerProps } from '@/types';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function Timer({
  timeLeft,
  isRunning,
  label = 'FOCUS',
  taskTitle,
  onStart,
  onPause,
  onClear,
}: TimerProps) {
  return (
    <div className={cn('flex flex-col items-center gap-6')}>
      <div
        className="flex size-48 flex-col items-center justify-center gap-1 
      rounded-full border-[8px] border-destructive"
      >
        <span className="tabular-nums text-4xl font-bold text-foreground">
          {formatTime(timeLeft)}
        </span>
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          {label}
        </span>
      </div>
      {taskTitle && (
        <p className="max-w-64 truncate text-sm text-muted-foreground">Focusing on: {taskTitle}</p>
      )}
      <div className="flex w-full max-w-64 gap-2">
        {isRunning ? (
          <Button
            variant="destructive"
            size="lg"
            className="flex-1 gap-2 rounded-full bg-destructive text-white hover:bg-destructive/90"
            onClick={onPause}
          >
            <Pause />
            Pause
          </Button>
        ) : (
          <Button
            variant="destructive"
            size="lg"
            className="flex-1 gap-2 rounded-full bg-destructive text-white hover:bg-destructive/90"
            onClick={onStart}
          >
            <Play />
            Start
          </Button>
        )}
        <Button variant="outline" size="lg" className="flex-1 gap-2 rounded-full" onClick={onClear}>
          <RotateCcw />
          Clear
        </Button>
      </div>
    </div>
  );
}
