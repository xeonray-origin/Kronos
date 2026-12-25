import client from './client';
import type { CreateTaskInput, ITask, ITaskResponse, UpdateTaskInput } from '@/types';

const toTask = ({ _id, ...task }: ITaskResponse): ITask => ({ ...task, id: _id });

export const getTasks = () =>
  client.get<ITaskResponse[]>('/task').then((response) => response.data.map(toTask));

export const createTask = (input: CreateTaskInput) =>
  client.post<ITaskResponse>('/task/create', input).then((response) => toTask(response.data));

export const deleteTask = (id: string) => client.delete(`/task/delete/${id}`).then(() => undefined);

export const logTime = (id: string, durationSeconds: number) =>
  client
    .post<ITaskResponse>(`/task/log-time/${id}`, { durationSeconds })
    .then((response) => toTask(response.data));

export const updateTask = (id: string, input: UpdateTaskInput) =>
  client.put<ITaskResponse>(`/task/update/${id}`, input).then((response) => toTask(response.data));
