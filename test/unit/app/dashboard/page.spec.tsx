import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const { mockAuth } = vi.hoisted(() => ({ mockAuth: vi.fn() }));
const { mockRedirect } = vi.hoisted(() => {
  const redirect = vi.fn(() => { throw new Error('NEXT_REDIRECT'); });
  return { mockRedirect: redirect };
});

vi.mock('@/lib/auth', () => ({ auth: mockAuth }));
vi.mock('next/navigation', () => ({ redirect: mockRedirect }));
vi.mock('next-auth/react', () => ({
  useSession: vi.fn(() => ({
    data: { user: { email: 'test@example.com' }, accessToken: 'test-token' },
    status: 'authenticated',
  })),
}));

import DashboardPage from '@/app/(dashboard)/dashboard/page';

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ data: [], total: 0, page: 1, perPage: 5, totalPages: 0 }),
  });
});

describe('DashboardPage', () => {
  it('redirects to login when no session', async () => {
    mockAuth.mockResolvedValue({ user: null });
    await expect(DashboardPage()).rejects.toThrow('NEXT_REDIRECT');
    expect(mockRedirect).toHaveBeenCalledWith('/auth/login');
  });

  it('shows welcome message with email prefix', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'john@example.com' } });
    await render(await DashboardPage());
    expect(screen.getByText(/welcome back, john/i)).toBeInTheDocument();
  });

  it('shows stat cards', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    expect(screen.getByText('Movements Learned')).toBeInTheDocument();
    expect(screen.getByText('Hours Trained')).toBeInTheDocument();
    expect(screen.getByText('Weekly Streak')).toBeInTheDocument();
  });

  it('shows stat values as 0', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('0 days')).toBeInTheDocument();
  });

  it('has browse movements button', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    const btn = screen.getByRole('link', { name: /browse movements/i });
    expect(btn).toHaveAttribute('href', '/dashboard/movements');
  });

  it('has log new training button', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    const btn = screen.getByRole('link', { name: /log new training/i });
    expect(btn).toHaveAttribute('href', '/dashboard/training/new');
  });

  it('renders RecentTrainings component', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    expect(screen.getByText('Recent Trainings')).toBeInTheDocument();
  });

  it('shows subtitle about tracking journey', async () => {
    mockAuth.mockResolvedValue({ user: { email: 'test@example.com' } });
    await render(await DashboardPage());
    expect(screen.getByText(/track your jiu-jitsu journey/i)).toBeInTheDocument();
  });
});
