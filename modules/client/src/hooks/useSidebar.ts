import { uiActions, useAppDispatch, useAppSelector } from '@/store';

export function useSidebar() {
  const dispatch = useAppDispatch();
  const isSidebarOpen = useAppSelector((state) => state.ui.isSidebarOpen);

  return {
    isSidebarOpen,
    toggleSidebar: () => dispatch(uiActions.toggleSidebar()),
    closeSidebar: () => dispatch(uiActions.closeSidebar()),
  };
}
