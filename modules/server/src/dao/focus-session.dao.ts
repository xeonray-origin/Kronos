import { FocusSession } from '@/entities';
import { FocusSession as FocusSessionModel } from '@/models';
import { IFocusSessionDAO } from '@/interfaces/focus-session.interface';

export class FocusSessionDAO implements IFocusSessionDAO {
  async create(session: FocusSession): Promise<FocusSession> {
    const created = await FocusSessionModel.create(session);
    return created as unknown as FocusSession;
  }

  async findByUserIdInRange(userId: string, from: Date, to: Date): Promise<FocusSession[]> {
    const sessions = await FocusSessionModel.find({
      userId,
      startedAt: { $gte: from, $lte: to },
    }).sort({ startedAt: 1 });
    return sessions as unknown as FocusSession[];
  }
}
