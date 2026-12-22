import { FocusSession } from '@/entities';
import { IAction, IRequest } from '@/interfaces';

export default class FocusSessionController {
  constructor(protected getFocusSessionsInRange: IAction<FocusSession[]>) {}

  async getInRange(request: IRequest): Promise<FocusSession[]> {
    const userId = request.params?.userId as string;
    const { from, to } = request.params ?? {};
    return this.getFocusSessionsInRange.call(userId, { from, to });
  }
}
