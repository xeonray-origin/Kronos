import { FocusSession } from '@/entities';
import { FocusSession as FocusSessionModel } from '@/models';
import { IFocusSessionDAO } from '@/interfaces/focus-session.interface';

export class FocusSessionDAO implements IFocusSessionDAO {
  async create(session: FocusSession): Promise<FocusSession> {
    const created = await FocusSessionModel.create(session);
    return created as unknown as FocusSession;
  }
}
