import type { IUiState } from '@/types';

export default {
  toggleSidebar(state: IUiState) {
    return { ...state, isSidebarOpen: !state.isSidebarOpen };
  },
  closeSidebar(state: IUiState) {
    return { ...state, isSidebarOpen: false };
  },
};
