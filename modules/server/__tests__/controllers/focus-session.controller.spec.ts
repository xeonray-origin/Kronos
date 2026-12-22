import FocusSessionController from '@/controllers/focus-session.controller';
import { FocusSession } from '@/entities';
import { IAction } from '@/interfaces';

describe('FocusSessionController', () => {
  it('delegates to the action with userId and the range from params', async () => {
    const action: jest.Mocked<IAction<FocusSession[]>> = { call: jest.fn() };
    const sessions = [{ durationSeconds: 60 } as FocusSession];
    action.call.mockResolvedValue(sessions);

    const result = await new FocusSessionController(action).getInRange({
      params: { userId: 'user-1', from: '2026-01-01', to: '2026-01-02' },
    });

    expect(action.call).toHaveBeenCalledWith('user-1', { from: '2026-01-01', to: '2026-01-02' });
    expect(result).toBe(sessions);
  });
});
