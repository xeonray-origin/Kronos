import { Types } from 'mongoose';
import Entity from './entity';

export class FocusSession extends Entity<FocusSession> {
  _id?: Types.ObjectId;
  userId!: Types.ObjectId | string;
  taskId!: Types.ObjectId | string;
  startedAt!: Date;
  endedAt!: Date;
  durationSeconds!: number;
  type!: 'FOCUS' | 'BREAK';
}
