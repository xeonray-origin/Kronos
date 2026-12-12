import { render, screen, fireEvent } from '@testing-library/react';
import { Bell } from 'lucide-react';
import { Sidebar } from '@/components';

describe('Sidebar', () => {
  it('renders default user and links with no labels', () => {
    render(<Sidebar />);

    expect(screen.getByText('Xeonray')).toBeInTheDocument();
    expect(screen.getByText('Inbox')).toBeInTheDocument();
    expect(screen.getByText('Today')).toBeInTheDocument();
    expect(screen.getByText('Upcoming')).toBeInTheDocument();
    expect(screen.queryByText('Analyze')).not.toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: 'Notifications' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Toggle sidebar' })).toBeInTheDocument();
  });

  it('renders provided user and links', () => {
    render(
      <Sidebar
        user={{ name: 'Ada', avatarUrl: 'https://example.com/ada.png' }}
        links={[{ icon: Bell, label: 'Alerts', active: true }]}
      />,
    );

    expect(screen.getByText('Ada')).toBeInTheDocument();
    expect(screen.getByText('Alerts')).toBeInTheDocument();
    expect(screen.queryByText('Today')).not.toBeInTheDocument();
  });

  it('slides off-screen when closed and renders no backdrop', () => {
    render(<Sidebar />);

    expect(screen.getByRole('complementary').className).toMatch(/-translate-x-full/);
    expect(screen.queryByRole('button', { name: 'Close sidebar' })).not.toBeInTheDocument();
  });

  it('shows the backdrop when open and closes from backdrop and toggle button', () => {
    const onClose = jest.fn();
    render(<Sidebar isOpen onClose={onClose} />);

    expect(screen.getByRole('complementary').className).not.toMatch(/-translate-x-full/);

    fireEvent.click(screen.getByRole('button', { name: 'Close sidebar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Toggle sidebar' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('collapses to icons only and expands back from the button under the profile', () => {
    render(<Sidebar />);
    const aside = screen.getByRole('complementary');
    expect(aside).toHaveAttribute('data-collapsed', 'false');

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }));
    expect(aside).toHaveAttribute('data-collapsed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(aside).toHaveAttribute('data-collapsed', 'false');
  });
});
