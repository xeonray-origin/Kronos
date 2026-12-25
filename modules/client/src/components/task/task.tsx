import { CalendarIcon, CheckIcon, ClockIcon, FlagIcon, Trash2Icon } from 'lucide-react';
import { Badge } from '@/components/base/badge';
import { cn } from '@/lib/utils';
import { formatDueDate } from '@/lib/dates';
import { formatTimeSpent } from '@/lib/time';
import { labelColor } from '@/lib/labels';
import { TaskStatus } from '@/types';
import type { TaskProps } from '@/types';

const PRIORITY_BADGE = {
  LOW: { label: 'Low', variant: 'secondary', className: '' },
  MEDIUM: {
    label: 'Medium',
    variant: 'secondary',
    className: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  HIGH: {
    label: 'High',
    variant: 'secondary',
    className: 'bg-orange-500/15 text-orange-600 dark:text-orange-400',
  },
  CRITICAL: { label: 'Critical', variant: 'destructive', className: '' },
} as const;

export function Task({
  id,
  title,
  dueDate,
  labels,
  priority,
  status,
  timeSpentSeconds = 0,
  handleTimer: showTimer,
  onToggleStatus,
  onDelete,
  onEdit,
}: TaskProps) {
  const done = status === TaskStatus.DONE;
  const hasLabels = labels !== undefined && labels.length > 0;
  const hasTimeSpent = timeSpentSeconds >= 60;
  const hasRight = dueDate || hasLabels || priority || hasTimeSpent || showTimer;

  return (
    <div className="flex items-center gap-3 px-4 py-3 hover:bg-muted/30 transition-colors">
      <button
        type="button"
        onClick={id ? () => onToggleStatus?.(id) : undefined}
        className={cn(
          'h-5 w-5 shrink-0 rounded-full border-2 transition-colors flex items-center justify-center',
          done
            ? 'bg-emerald-500 border-emerald-500'
            : 'border-muted-foreground hover:border-primary',
        )}
        aria-label="Complete task"
      >
        {done && <CheckIcon className="h-3 w-3 text-white" />}
      </button>
      {onEdit && id ? (
        <button
          type="button"
          onClick={() => onEdit(id)}
          className={cn(
            'flex-1 text-left text-sm font-medium leading-snug truncate min-w-0 hover:underline',
            done ? 'line-through text-muted-foreground' : 'text-foreground',
          )}
        >
          {title}
        </button>
      ) : (
        <span
          className={cn(
            'flex-1 text-sm font-medium leading-snug truncate min-w-0',
            done ? 'line-through text-muted-foreground' : 'text-foreground',
          )}
        >
          {title}
        </span>
      )}
      {hasRight && (
        <div className="flex items-center gap-2 shrink-0">
          {hasLabels && (
            <div className="flex items-center gap-1">
              {labels.map((label) => (
                <Badge key={label} className={cn('border-transparent', labelColor(label).chip)}>
                  {label}
                </Badge>
              ))}
            </div>
          )}
          {priority && (
            <Badge
              variant={PRIORITY_BADGE[priority].variant}
              className={PRIORITY_BADGE[priority].className}
            >
              <FlagIcon />
              {PRIORITY_BADGE[priority].label}
            </Badge>
          )}
          {dueDate && (
            <span className="flex items-center gap-1 text-xs text-destructive">
              <CalendarIcon className="h-3 w-3" />
              {formatDueDate(dueDate)}
            </span>
          )}
          {hasTimeSpent && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatTimeSpent(timeSpentSeconds)}
            </span>
          )}
          {showTimer && id && (
            <button
              type="button"
              onClick={() => showTimer(id)}
              aria-label="Toggle task timer card"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <ClockIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
      {onDelete && id && (
        <button
          type="button"
          onClick={() => onDelete(id)}
          aria-label="Delete task"
          className="shrink-0 text-muted-foreground hover:text-destructive transition-colors"
        >
          <Trash2Icon className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
