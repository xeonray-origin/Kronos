import { render, screen, fireEvent } from '@testing-library/react';

import { Topbar } from '../topbar';

describe('Topbar', () => {
  const onToggleTheme = jest.fn();

  beforeEach(() => {
    onToggleTheme.mockClear();
  });

  describe('rendering', () => {
    it('renders with default app name', () => {
      render(<Topbar onToggleTheme={onToggleTheme} />);

      expect(screen.getByText('Kronos')).toBeInTheDocument();
    });

    it('renders with custom app name', () => {
      render(<Topbar appName="MyApp" onToggleTheme={onToggleTheme} />);

      expect(screen.getByText('MyApp')).toBeInTheDocument();
    });

    it('renders the Add task button when logged in', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isLoggedIn={true} />);

      expect(screen.getByText('Add task')).toBeInTheDocument();
    });

    it('renders the theme toggle button when logged in', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isLoggedIn={true} />);

      expect(screen.getByLabelText('Toggle theme')).toBeInTheDocument();
    });

    it('displays first character of app name in icon badge', () => {
      render(<Topbar appName="Tasks" onToggleTheme={onToggleTheme} />);

      expect(screen.getByText('T')).toBeInTheDocument();
    });

    it('hides the Add task button when logged out', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isLoggedIn={false} />);

      expect(screen.queryByText('Add task')).not.toBeInTheDocument();
    });

    it('hides the theme toggle button when logged out', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isLoggedIn={false} />);

      expect(screen.queryByLabelText('Toggle theme')).not.toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('calls onAddTask when Add task button is clicked', () => {
      const onAddTask = jest.fn();

      render(<Topbar onAddTask={onAddTask} onToggleTheme={onToggleTheme} isLoggedIn={true} />);

      fireEvent.click(screen.getByText('Add task'));

      expect(onAddTask).toHaveBeenCalledTimes(1);
    });

    it('calls onToggleTheme with false when isDark is true', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isDark={true} isLoggedIn={true} />);

      fireEvent.click(screen.getByLabelText('Toggle theme'));

      expect(onToggleTheme).toHaveBeenCalledWith(false);
    });

    it('calls onToggleTheme with true when isDark is false', () => {
      render(<Topbar onToggleTheme={onToggleTheme} isDark={false} isLoggedIn={true} />);

      fireEvent.click(screen.getByLabelText('Toggle theme'));

      expect(onToggleTheme).toHaveBeenCalledWith(true);
    });
  });

  describe('sidebar toggle', () => {
    it('renders the sidebar toggle and calls onToggleSidebar when logged in', () => {
      const onToggleSidebar = jest.fn();
      render(<Topbar onToggleTheme={onToggleTheme} onToggleSidebar={onToggleSidebar} isLoggedIn />);

      fireEvent.click(screen.getByLabelText('Toggle sidebar'));
      expect(onToggleSidebar).toHaveBeenCalledTimes(1);
    });

    it('does not render the sidebar toggle when logged out', () => {
      render(<Topbar onToggleTheme={onToggleTheme} />);

      expect(screen.queryByLabelText('Toggle sidebar')).not.toBeInTheDocument();
    });
  });
});
