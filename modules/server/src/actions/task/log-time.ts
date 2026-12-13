import { FocusSession, Task } from '@/entities';
import { ValidationError } from '@/errors';
import { IAction, IFocusSessionDAO, ITaskDAO, ITaskTimeInput, IValidator } from '@/interfaces';
import { assertValid } from '@/utils';

class LogTaskTime implements IAction<Task> {
  constructor(
    protected validator: IValidator<ITaskTimeInput>,
    protected taskDAO: ITaskDAO,
    protected focusSessionDAO: IFocusSessionDAO,
  ) {}

  async call(id: string, userId: string, payload: Partial<ITaskTimeInput>): Promise<Task> {
    const { durationSeconds } = assertValid(this.validator, payload);
    const updated = await this.taskDAO.logTime(id, userId, durationSeconds);
    if (!updated) throw new ValidationError('Task not found', undefined, 404);

    const endedAt = new Date();
    const startedAt = new Date(endedAt.getTime() - durationSeconds * 1000);
    const session: FocusSession = {
      userId,
      taskId: id,
      startedAt,
      endedAt,
      durationSeconds,
      type: 'FOCUS',
    };
    await this.focusSessionDAO.create(session);
    return updated;
  }
}

export default LogTaskTime;
