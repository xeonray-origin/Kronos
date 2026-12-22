import { GetFocusSessionsInRange } from '@/actions';
import { FocusSessionController } from '@/controllers';
import { FocusSessionDAO } from '@/dao';
import SessionMiddleware from '@/middlewares/session.middleware';
import { focusSessionRangeValidator, JWTToken } from '@/utils';
import express, { NextFunction, Request, Response, Router } from 'express';

const GetFocusSessionsInRangeAction = new GetFocusSessionsInRange(
  focusSessionRangeValidator,
  new FocusSessionDAO(),
);

const sessionMiddleware = new SessionMiddleware(new JWTToken());
const controller = new FocusSessionController(GetFocusSessionsInRangeAction);
const router: Router = express.Router();

router.use((req: Request, res: Response, next: NextFunction) =>
  sessionMiddleware.handle(req, res, next),
);

const queryString = (value: unknown): string => (typeof value === 'string' ? value : '');

router.get('/', async (request: Request, response: Response, next: NextFunction) => {
  try {
    const result = await controller.getInRange({
      params: {
        userId: response.locals.user.userId as string,
        from: queryString(request.query.from),
        to: queryString(request.query.to),
      },
    });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

export default router;
