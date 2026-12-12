import { createSlice } from '@reduxjs/toolkit';
import type { IUiState } from '@/types';
import { uiReducer } from '../reducer';

const initialState: IUiState = {
  isSidebarOpen: false,
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: uiReducer,
});

export default uiSlice;
