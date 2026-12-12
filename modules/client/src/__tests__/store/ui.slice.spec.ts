import { uiSlice } from '@/store/slice/ui.slice';

const reducer = uiSlice.reducer;
const { toggleSidebar, closeSidebar } = uiSlice.actions;

describe('ui slice', () => {
  it('returns the initial state with the sidebar closed', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual({ isSidebarOpen: false });
  });

  it('toggleSidebar flips the open flag', () => {
    const opened = reducer({ isSidebarOpen: false }, toggleSidebar());
    expect(opened.isSidebarOpen).toBe(true);
    expect(reducer(opened, toggleSidebar()).isSidebarOpen).toBe(false);
  });

  it('closeSidebar always closes', () => {
    expect(reducer({ isSidebarOpen: true }, closeSidebar()).isSidebarOpen).toBe(false);
    expect(reducer({ isSidebarOpen: false }, closeSidebar()).isSidebarOpen).toBe(false);
  });
});
