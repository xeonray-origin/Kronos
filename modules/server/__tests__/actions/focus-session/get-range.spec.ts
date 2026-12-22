import GetFocusSessionsInRange from '@/actions/focus-session/get-range';
import { FocusSession } from '@/entities';
import { ValidationError } from '@/errors';
import { IFocusSessionDAO } from '@/interfaces';
import { focusSessionRangeValidator } from '@/utils';

const mockDAO: IFocusSessionDAO = { create: jest.fn(), findByUserIdInRange: jest.fn() };

describe('GetFocusSessionsInRange', () => {
  const action = new GetFocusSessionsInRange(focusSessionRangeValidator, mockDAO);

  beforeEach(() => jest.clearAllMocks());

  it('queries the DAO for the user with an inclusive range and returns the sessions', async () => {
    const sessions = [{ durationSeconds: 1500 } as FocusSession];
    (mockDAO.findByUserIdInRange as jest.Mock).mockResolvedValueOnce(sessions);

    const result = await action.call('user-1', { from: '2026-01-01', to: '2026-01-02' });

    expect(mockDAO.findByUserIdInRange).toHaveBeenCalledWith(
      'user-1',
      new Date('2026-01-01T00:00:00.000Z'),
      new Date('2026-01-02T23:59:59.999Z'),
    );
    expect(result).toBe(sessions);
  });

  it('throws a ValidationError without touching the DAO for an invalid range', async () => {
    await expect(action.call('user-1', { from: '2026-01-01', to: '2027-01-01' })).rejects.toThrow(
      ValidationError,
    );
    expect(mockDAO.findByUserIdInRange).not.toHaveBeenCalled();
  });

  it('propagates DAO errors', async () => {
    (mockDAO.findByUserIdInRange as jest.Mock).mockRejectedValueOnce(new Error('DAO error'));

    await expect(action.call('user-1', { from: '2026-01-01', to: '2026-01-02' })).rejects.toThrow(
      'DAO error',
    );
  });
});
