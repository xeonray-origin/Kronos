import { store, useAppDispatch, useAppSelector } from './store';
import { taskSlice, authSlice, uiSlice } from './slice';

const taskActions = taskSlice.actions;
const authActions = authSlice.actions;
const uiActions = uiSlice.actions;

export { authActions, taskActions, uiActions };

export { store, useAppDispatch, useAppSelector };
