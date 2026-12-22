import { FocusSession } from '@/entities';

export interface IFocusSessionRangeInput {
  from: string;
  to: string;
}

export interface IFocusSessionDAO {
  create: (session: FocusSession) => Promise<FocusSession>;
  findByUserIdInRange: (userId: string, from: Date, to: Date) => Promise<FocusSession[]>;
}
