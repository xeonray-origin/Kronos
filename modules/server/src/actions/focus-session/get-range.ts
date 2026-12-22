import { FocusSession } from '@/entities';
import { IAction, IFocusSessionDAO, IFocusSessionRangeInput, IValidator } from '@/interfaces';
import { assertValid } from '@/utils';
import { parseRangeBoundary } from '@/utils/validators/focus-session.validator';

class GetFocusSessionsInRange implements IAction<FocusSession[]> {
  constructor(
    protected validator: IValidator<IFocusSessionRangeInput>,
    protected focusSessionDAO: IFocusSessionDAO,
  ) {}

  async call(userId: string, payload: Partial<IFocusSessionRangeInput>): Promise<FocusSession[]> {
    const { from, to } = assertValid(this.validator, payload);
    return this.focusSessionDAO.findByUserIdInRange(
      userId,
      parseRangeBoundary(from),
      parseRangeBoundary(to, true),
    );
  }
}

export default GetFocusSessionsInRange;
