import type { ReactNode } from 'react';
import { Provider } from 'react-redux';
import { act, renderHook } from '@testing-library/react';
import { useSidebar } from '@/hooks/useSidebar';
import { store } from '@/store';

const wrapper = ({ children }: { children: ReactNode }) => (
  <Provider store={store}>{children}</Provider>
);

describe('useSidebar', () => {
  it('toggles and closes the sidebar through the store', () => {
    const { result } = renderHook(() => useSidebar(), { wrapper });
    expect(result.current.isSidebarOpen).toBe(false);

    act(() => result.current.toggleSidebar());
    expect(result.current.isSidebarOpen).toBe(true);

    act(() => result.current.closeSidebar());
    expect(result.current.isSidebarOpen).toBe(false);
  });
});
