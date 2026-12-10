import { groupTasksByLabel, labelColor, labelCounts } from '@/lib/labels';
import { TaskStatus, type ITask } from '@/types';

const task = (id: string, labels?: string[]): ITask => ({
  id,
  title: `Task ${id}`,
  userId: 'u1',
  status: TaskStatus.BACKLOG,
  ...(labels ? { labels } : {}),
});

describe('labelColor', () => {
  it('is stable for the same label and differs across labels', () => {
    expect(labelColor('frontend')).toBe(labelColor('frontend'));
    expect(labelColor('frontend')).not.toBe(labelColor('auth'));
  });

  it('returns the first color for an empty label', () => {
    expect(labelColor('').dot).toBe('bg-blue-500');
  });
});

describe('groupTasksByLabel', () => {
  it('returns no groups for an empty task list', () => {
    expect(groupTasksByLabel([])).toEqual([]);
  });

  it('buckets by label alphabetically, dedupes, and puts unlabeled tasks last', () => {
    const multi = task('1', ['frontend', 'auth']);
    const duplicated = task('2', ['frontend', 'frontend']);
    const emptyLabels = task('3', []);
    const noLabels = task('4');

    const groups = groupTasksByLabel([multi, duplicated, emptyLabels, noLabels]);

    expect(groups.map((group) => group.label)).toEqual(['auth', 'frontend', null]);
    expect(groups[0]!.tasks).toEqual([multi]);
    expect(groups[1]!.tasks).toEqual([multi, duplicated]);
    expect(groups[2]!.tasks).toEqual([emptyLabels, noLabels]);
  });
});

describe('groupTasksByLabel ordering', () => {
  const make = (id: string, priority?: ITask['priority'], dueDate?: string): ITask => ({
    ...task(id, ['work']),
    priority,
    dueDate,
  });

  it('sorts by priority (CRITICAL first, none last), then due date, undated last', () => {
    const low = make('low', 'LOW', '2026-01-01');
    const none = make('none');
    const critLate = make('critLate', 'CRITICAL', '2026-09-01');
    const critEarly = make('critEarly', 'CRITICAL', '2026-02-01');
    const critUndated = make('critUndated', 'CRITICAL');
    const high = make('high', 'HIGH');
    const medium = make('medium', 'MEDIUM');

    const [group] = groupTasksByLabel([low, none, critLate, critUndated, high, critEarly, medium]);

    expect(group!.tasks.map((t) => t.id)).toEqual([
      'critEarly',
      'critLate',
      'critUndated',
      'high',
      'medium',
      'low',
      'none',
    ]);
  });

  it('keeps undated tasks after dated ones regardless of input order', () => {
    const dated = make('dated', 'LOW', '2026-01-01');
    const undated = make('undated', 'LOW');
    expect(groupTasksByLabel([undated, dated])[0]!.tasks.map((t) => t.id)).toEqual([
      'dated',
      'undated',
    ]);
  });

  it('sorts the unlabeled bucket too', () => {
    const a = { ...task('a'), priority: 'LOW' as const };
    const b = { ...task('b'), priority: 'CRITICAL' as const };
    expect(groupTasksByLabel([a, b])[0]!.tasks.map((t) => t.id)).toEqual(['b', 'a']);
  });
});

describe('labelCounts', () => {
  it('counts labeled groups and excludes the unlabeled bucket', () => {
    const counts = labelCounts([
      task('1', ['frontend', 'auth']),
      task('2', ['frontend']),
      task('3'),
    ]);

    expect(counts).toEqual([
      { label: 'auth', count: 1 },
      { label: 'frontend', count: 2 },
    ]);
  });
});
