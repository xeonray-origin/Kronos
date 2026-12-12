import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import AuthenticationLayout from '@/layouts/authentication';
import { store } from '@/store';
import { authApi } from '@/api';

jest.mock('@/api', () => ({
  authApi: { initiateRegister: jest.fn(), initateLogin: jest.fn() },
}));

const renderAuth = () =>
  render(
    <Provider store={store}>
      <AuthenticationLayout />
    </Provider>,
  );

describe('Login route', () => {
  it('renders the welcome heading', () => {
    renderAuth();
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('renders the account subtitle', () => {
    renderAuth();
    expect(screen.getByText('Sign in to your Kronos account')).toBeInTheDocument();
  });

  it('renders the login form', () => {
    renderAuth();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('alex@company.com')).toBeInTheDocument();
  });

  it('renders the sign up prompt and link', () => {
    renderAuth();
    expect(screen.getByText(/don't have an account/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign up free/i })).toBeInTheDocument();
  });

  it('shows the signup form without the welcome heading after clicking sign up', () => {
    renderAuth();
    fireEvent.click(screen.getByRole('button', { name: /sign up free/i }));
    expect(screen.getByPlaceholderText('Alex Johnson')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.getByText(/already have an account/i)).toBeInTheDocument();
  });

  it('returns to the login form when clicking sign in', () => {
    renderAuth();
    fireEvent.click(screen.getByRole('button', { name: /sign up free/i }));
    fireEvent.click(screen.getByRole('button', { name: /^sign in$/i }));
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Alex Johnson')).not.toBeInTheDocument();
  });

  it('returns to the login form after a successful signup', async () => {
    (authApi.initiateRegister as jest.Mock).mockResolvedValue({});
    renderAuth();
    fireEvent.click(screen.getByRole('button', { name: /sign up free/i }));
    fireEvent.click(screen.getByRole('button', { name: /^sign up$/i }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
