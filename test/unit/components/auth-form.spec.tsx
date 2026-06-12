import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { mockSignIn } = vi.hoisted(() => ({ mockSignIn: vi.fn() }));
const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
const { mockRefresh } = vi.hoisted(() => ({ mockRefresh: vi.fn() }));
const { mockToastSuccess } = vi.hoisted(() => ({ mockToastSuccess: vi.fn() }));
const { mockToastError } = vi.hoisted(() => ({ mockToastError: vi.fn() }));

vi.mock('next-auth/react', () => ({ signIn: mockSignIn }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush, refresh: mockRefresh }) }));
vi.mock('sonner', () => ({ toast: { success: mockToastSuccess, error: mockToastError } }));

import { AuthForm } from '@/components/auth-form';

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn();
});

async function fillAndSubmit(email: string, password: string) {
  const emailInput = screen.getByLabelText(/email/i);
  const passwordInput = screen.getByLabelText(/password/i);
  await userEvent.type(emailInput, email);
  await userEvent.type(passwordInput, password);
  await userEvent.click(screen.getAllByRole('button', { name: /sign in|create account/i })[0]);
}

describe('AuthForm', () => {
  describe('login mode', () => {
    beforeEach(() => {
      mockSignIn.mockResolvedValue({ error: null });
    });

    it('renders email and password fields', () => {
      render(<AuthForm mode="login" />);
      expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    });

    it('renders welcome back title', () => {
      render(<AuthForm mode="login" />);
      expect(screen.getAllByText('Welcome back').length).toBeGreaterThanOrEqual(1);
    });

    it('renders sign in button', () => {
      render(<AuthForm mode="login" />);
      expect(screen.getAllByRole('button', { name: /sign in/i }).length).toBeGreaterThanOrEqual(1);
    });

    it('calls signIn on submit and navigates to dashboard', async () => {
      render(<AuthForm mode="login" />);
      await fillAndSubmit('test@example.com', 'password123');
      expect(mockSignIn).toHaveBeenCalledWith('credentials', {
        email: 'test@example.com',
        password: 'password123',
        redirect: false,
      });
      expect(mockToastSuccess).toHaveBeenCalledWith('Welcome back!');
      expect(mockPush).toHaveBeenCalledWith('/dashboard');
      expect(mockRefresh).toHaveBeenCalled();
    });

    it('shows error message and resend button when email verification required', async () => {
      mockSignIn.mockResolvedValue({ error: 'Please verify your email before logging in' });
      render(<AuthForm mode="login" />);
      await fillAndSubmit('test@example.com', 'password123');
      expect(screen.getByText(/please verify your email/i)).toBeInTheDocument();
      expect(screen.getAllByRole('button', { name: /resend verification email/i }).length).toBeGreaterThanOrEqual(1);
      expect(mockToastError).toHaveBeenCalled();
    });

    it('shows generic error for invalid credentials', async () => {
      mockSignIn.mockResolvedValue({ error: 'Invalid credentials' });
      render(<AuthForm mode="login" />);
      await fillAndSubmit('test@example.com', 'wrong');
      expect(screen.getByText(/invalid email or password/i)).toBeInTheDocument();
    });

    it('has a link to register', () => {
      render(<AuthForm mode="login" />);
      const link = screen.getAllByRole('link', { name: /sign up/i })[0];
      expect(link).toHaveAttribute('href', '/auth/register');
    });

    it('does not show password strength indicator', () => {
      render(<AuthForm mode="login" />);
      expect(screen.queryByText(/at least 8 characters/i)).not.toBeInTheDocument();
    });
  });

  describe('register mode', () => {
    beforeEach(() => {
      mockSignIn.mockResolvedValue({ error: null });
    });

    it('renders create account title', () => {
      render(<AuthForm mode="register" />);
      expect(screen.getAllByText('Start your journey').length).toBeGreaterThanOrEqual(1);
    });

    it('renders create account button', () => {
      render(<AuthForm mode="register" />);
      expect(screen.getAllByRole('button', { name: /create account/i }).length).toBeGreaterThanOrEqual(1);
    });

    it('calls register API then signIn on submit', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ accessToken: 'test-token' }),
      });
      render(<AuthForm mode="register" />);
      await fillAndSubmit('new@example.com', 'Secure@123');
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/auth/register'),
        expect.objectContaining({
          method: 'POST',
          body: expect.stringContaining('"email":"new@example.com"'),
        }),
      );
      expect(mockSignIn).toHaveBeenCalledWith('credentials', {
        email: 'new@example.com',
        password: 'Secure@123',
        isRegister: 'true',
        accessToken: 'test-token',
        redirect: false,
      });
      expect(mockToastSuccess).toHaveBeenCalledWith('Account created! Check your email to verify.');
      expect(mockPush).toHaveBeenCalledWith('/auth/verify-email');
    });

    it('shows error when registration API fails', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Email already in use' }),
      });
      render(<AuthForm mode="register" />);
      await fillAndSubmit('existing@example.com', 'Password@123');
      expect(screen.getByText(/email already in use/i)).toBeInTheDocument();
      expect(mockToastError).toHaveBeenCalledWith('Email already in use');
    });

    it('has a link to login', () => {
      render(<AuthForm mode="register" />);
      const link = screen.getAllByRole('link', { name: /sign in/i })[0];
      expect(link).toHaveAttribute('href', '/auth/login');
    });

    it('shows password strength indicator', () => {
      render(<AuthForm mode="register" />);
      expect(screen.getByText(/at least 8 characters/i)).toBeInTheDocument();
      expect(screen.getByText(/contains a number/i)).toBeInTheDocument();
      expect(screen.getByText(/contains a symbol/i)).toBeInTheDocument();
    });

    it('blocks submission when password does not meet requirements', async () => {
      render(<AuthForm mode="register" />);
      await fillAndSubmit('test@example.com', 'short');
      expect(global.fetch).not.toHaveBeenCalled();
      expect(mockSignIn).not.toHaveBeenCalled();
    });
  });
});
