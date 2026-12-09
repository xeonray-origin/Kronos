export enum TaskStatus {
  BACKLOG = 'BACKLOG',
  DONE = 'DONE',
}

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export const TASK_PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export type CreateTaskInput = Pick<
  ITask,
  'title' | 'description' | 'dueDate' | 'labels' | 'priority'
>;

export type UpdateTaskInput = Partial<
  Pick<ITask, 'title' | 'description' | 'labels' | 'status'>
> & {
  dueDate?: string | null;
  priority?: TaskPriority | null;
};

export type ITaskResponse = Omit<ITask, 'id'> & { _id?: string };

export interface ITask {
  id?: string;
  status: TaskStatus;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string;
  labels?: string[];
  priority?: TaskPriority;
}
