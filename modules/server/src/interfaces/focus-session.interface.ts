import { FocusSession } from '@/entities';

export interface IFocusSessionDAO {
  create: (session: FocusSession) => Promise<FocusSession>;
}
