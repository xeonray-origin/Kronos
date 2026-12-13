import { Types } from 'mongoose';
import { FocusSessionDAO } from '@/dao/focus-session.dao';
import { FocusSession } from '@/entities';
import { FocusSession as FocusSessionModel } from '@/models';

jest.mock('@/models', () => ({
  FocusSession: { create: jest.fn() },
}));

const mockCreate = FocusSessionModel.create as jest.Mock;

describe('FocusSessionDAO', () => {
  const dao = new FocusSessionDAO();
  const session: FocusSession = {
    userId: new Types.ObjectId(),
    taskId: new Types.ObjectId(),
    startedAt: new Date('2026-01-01T09:00:00.000Z'),
    endedAt: new Date('2026-01-01T09:25:00.000Z'),
    durationSeconds: 1500,
    type: 'FOCUS',
  };

  beforeEach(() => jest.clearAllMocks());

  it('returns the created session document', async () => {
    const doc = { _id: new Types.ObjectId(), ...session };
    mockCreate.mockResolvedValueOnce(doc);

    const result = await dao.create(session);

    expect(mockCreate).toHaveBeenCalledWith(session);
    expect(result).toEqual(doc);
  });

  it('propagates errors thrown by the model', async () => {
    mockCreate.mockRejectedValueOnce(new Error('DB create failed'));

    await expect(dao.create(session)).rejects.toThrow('DB create failed');
  });
});
