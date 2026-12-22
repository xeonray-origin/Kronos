import { NextFunction, Request, Response } from 'express';

const mockRouter = { use: jest.fn(), get: jest.fn() };
const mockController = { getInRange: jest.fn() };
const mockSessionHandle = jest.fn();

jest.mock('express', () => ({
  __esModule: true,
  default: { Router: jest.fn(() => mockRouter) },
}));
jest.mock('@/dao', () => ({ FocusSessionDAO: jest.fn() }));
jest.mock('@/actions', () => ({ GetFocusSessionsInRange: jest.fn() }));
jest.mock('@/controllers', () => ({ FocusSessionController: jest.fn(() => mockController) }));
jest.mock('@/middlewares/session.middleware', () => ({
  __esModule: true,
  default: jest.fn(() => ({ handle: mockSessionHandle })),
}));
jest.mock('@/utils', () => ({ JWTToken: jest.fn(), focusSessionRangeValidator: {} }));

import router from '@/routes/focus.route';

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<void> | void;

const makeResponse = (userId = 'user-123'): Response =>
  ({ locals: { user: { userId } }, send: jest.fn() }) as unknown as Response;

describe('focus route', () => {
  const useHandler = mockRouter.use.mock.calls[0][0] as Handler;
  const [getPath, getHandler] = mockRouter.get.mock.calls[0] as [string, Handler];
  const next = jest.fn() as jest.MockedFunction<NextFunction>;

  beforeEach(() => jest.clearAllMocks());

  it('applies session middleware before GET /', () => {
    expect(router).toBe(mockRouter);
    expect(getPath).toBe('/');
    const req = {} as Request;
    const res = makeResponse();
    useHandler(req, res, next);
    expect(mockSessionHandle).toHaveBeenCalledWith(req, res, next);
  });

  it('scopes the query to the authenticated user', async () => {
    const sessions = [{ durationSeconds: 60 }];
    mockController.getInRange.mockResolvedValue(sessions);
    const res = makeResponse();

    await getHandler(
      { query: { from: '2026-01-01', to: '2026-01-02', userId: 'attacker' } } as unknown as Request,
      res,
      next,
    );

    expect(mockController.getInRange).toHaveBeenCalledWith({
      params: { userId: 'user-123', from: '2026-01-01', to: '2026-01-02' },
    });
    expect(res.send).toHaveBeenCalledWith(sessions);
  });

  it('passes empty strings for missing or non-string query values', async () => {
    mockController.getInRange.mockResolvedValue([]);

    await getHandler({ query: { from: ['a', 'b'] } } as unknown as Request, makeResponse(), next);

    expect(mockController.getInRange).toHaveBeenCalledWith({
      params: { userId: 'user-123', from: '', to: '' },
    });
  });

  it('forwards errors to next', async () => {
    const error = new Error('boom');
    mockController.getInRange.mockRejectedValue(error);

    await getHandler({ query: {} } as unknown as Request, makeResponse(), next);

    expect(next).toHaveBeenCalledWith(error);
  });
});
