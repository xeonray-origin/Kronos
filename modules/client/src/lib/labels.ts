import type { ITask, TaskPriority } from '@/types/task.types';

const PRIORITY_RANK: Record<TaskPriority, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };

export function compareTasks(a: ITask, b: ITask) {
  const rankA = a.priority ? PRIORITY_RANK[a.priority] : Infinity;
  const rankB = b.priority ? PRIORITY_RANK[b.priority] : Infinity;
  if (rankA !== rankB) return rankA < rankB ? -1 : 1;
  if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
  if (a.dueDate) return -1;
  if (b.dueDate) return 1;
  return 0;
}

export interface LabelGroup {
  label: string | null;
  tasks: ITask[];
}

export interface LabelSummary {
  label: string;
  count: number;
}

export const LABEL_CATALOG = [
  'planning',
  'code-review',
  'frontend',
  'backend',
  'auth',
  'tooling',
  'design',
  'bug',
];

const LABEL_COLORS = [
  { chip: 'bg-blue-500/15 text-blue-600 dark:text-blue-400', dot: 'bg-blue-500' },
  { chip: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400', dot: 'bg-emerald-500' },
  { chip: 'bg-amber-500/15 text-amber-600 dark:text-amber-400', dot: 'bg-amber-500' },
  { chip: 'bg-violet-500/15 text-violet-600 dark:text-violet-400', dot: 'bg-violet-500' },
  { chip: 'bg-rose-500/15 text-rose-600 dark:text-rose-400', dot: 'bg-rose-500' },
  { chip: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400', dot: 'bg-cyan-500' },
  { chip: 'bg-orange-500/15 text-orange-600 dark:text-orange-400', dot: 'bg-orange-500' },
  { chip: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400', dot: 'bg-fuchsia-500' },
];

export function labelColor(label: string) {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  }
  return LABEL_COLORS[hash % LABEL_COLORS.length]!;
}

export function groupTasksByLabel(tasks: ITask[]): LabelGroup[] {
  const byLabel = new Map<string, ITask[]>();
  const unlabeled: ITask[] = [];

  for (const task of tasks) {
    const labels = [...new Set(task.labels ?? [])];
    if (labels.length === 0) {
      unlabeled.push(task);
      continue;
    }
    for (const label of labels) {
      const bucket = byLabel.get(label);
      if (bucket) bucket.push(task);
      else byLabel.set(label, [task]);
    }
  }

  const groups: LabelGroup[] = [...byLabel.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, grouped]) => ({ label, tasks: grouped.sort(compareTasks) }));

  if (unlabeled.length > 0) groups.push({ label: null, tasks: unlabeled.sort(compareTasks) });
  return groups;
}

export function labelCounts(tasks: ITask[]): LabelSummary[] {
  return groupTasksByLabel(tasks)
    .filter((group) => group.label !== null)
    .map((group) => ({ label: group.label as string, count: group.tasks.length }));
}
