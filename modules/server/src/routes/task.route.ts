import { CreateTask, DeleteTask, GetUserTasks, LogTaskTime, UpdateTask } from '@/actions';
import { TaskController } from '@/controllers';
import { FocusSessionDAO, TaskDAO } from '@/dao';
import { Task } from '@/entities';
import { IValidator } from '@/interfaces';
import SessionMiddleware from '@/middlewares/session.middleware';
import { JWTToken, taskTimeValidator, taskUpdateValidator, taskValidator } from '@/utils';
import express, { NextFunction, Request, Response, Router } from 'express';

const taskDAO = new TaskDAO();
const focusSessionDAO = new FocusSessionDAO();

const CreateTaskAction = new CreateTask(taskValidator as unknown as IValidator<Task>, taskDAO);
const UpdateTaskAction = new UpdateTask(
  taskUpdateValidator as unknown as IValidator<Task>,
  taskDAO,
);
const DeleteTaskAction = new DeleteTask(taskDAO);
const GetUserTasksAction = new GetUserTasks(taskDAO);
const LogTaskTimeAction = new LogTaskTime(taskTimeValidator, taskDAO, focusSessionDAO);

const sessionMiddleware = new SessionMiddleware(new JWTToken());
const controller = new TaskController(
  CreateTaskAction,
  UpdateTaskAction,
  DeleteTaskAction,
  GetUserTasksAction,
  LogTaskTimeAction,
);
const router: Router = express.Router();

router.use((req: Request, res: Response, next: NextFunction) =>
  sessionMiddleware.handle(req, res, next),
);

router.get('/', async (_request: Request, response: Response, next: NextFunction) => {
  try {
    const userId = response.locals.user.userId as string;
    const result = await controller.getByUser({ params: { userId } });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

router.post('/create', async (request: Request, response: Response, next: NextFunction) => {
  try {
    const body = { ...request.body, userId: response.locals.user.userId as string };
    const result = await controller.create({ body });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

router.put('/update/:id', async (request: Request, response: Response, next: NextFunction) => {
  try {
    const result = await controller.update({
      body: request.body,
      params: {
        id: request.params.id as string,
        userId: response.locals.user.userId as string,
      },
    });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

router.delete('/delete/:id', async (request: Request, response: Response, next: NextFunction) => {
  try {
    const result = await controller.delete({
      params: {
        id: request.params.id as string,
        userId: response.locals.user.userId as string,
      },
    });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

router.post('/log-time/:id', async (request: Request, response: Response, next: NextFunction) => {
  try {
    const result = await controller.logTime({
      body: request.body,
      params: {
        id: request.params.id as string,
        userId: response.locals.user.userId as string,
      },
    });
    response.send(result);
  } catch (err) {
    next(err);
  }
});

export default router;
