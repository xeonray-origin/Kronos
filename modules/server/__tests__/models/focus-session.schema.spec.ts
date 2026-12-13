import { focusSessionSchema } from '@/models/focus-session.schema';

jest.mock('@/models/client', () => ({
  __esModule: true,
  default: { model: jest.fn(() => ({})) },
}));

describe('focusSessionSchema', () => {
  it('indexes sessions by userId and startedAt', () => {
    expect(focusSessionSchema.indexes()).toContainEqual([{ userId: 1, startedAt: 1 }, {}]);
  });

  it('restricts type to FOCUS or BREAK', () => {
    const type = focusSessionSchema.path('type') as unknown as { enumValues: string[] };
    expect(type.enumValues).toEqual(['FOCUS', 'BREAK']);
  });

  it('requires every field', () => {
    for (const field of ['userId', 'taskId', 'startedAt', 'endedAt', 'durationSeconds', 'type']) {
      expect(focusSessionSchema.path(field).isRequired).toBe(true);
    }
  });
});
