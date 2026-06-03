import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { mockUseSession } = vi.hoisted(() => ({ mockUseSession: vi.fn() }));
const { mockUsePathname } = vi.hoisted(() => ({ mockUsePathname: vi.fn() }));
const { mockSignOut } = vi.hoisted(() => ({ mockSignOut: vi.fn() }));

vi.mock('next-auth/react', () => ({ useSession: mockUseSession, signOut: mockSignOut }));
vi.mock('next/navigation', () => ({ usePathname: mockUsePathname }));

import { NavBar } from '@/components/nav-bar';

beforeEach(() => {
  vi.clearAllMocks();
  mockUsePathname.mockReturnValue('/dashboard');
});

function renderNavBar(userOverrides: Record<string, any> = {}) {
  mockUseSession.mockReturnValue({
    data: { user: { email: 'test@example.com', ...userOverrides } },
    status: 'authenticated',
  });
  return render(<NavBar />);
}

describe('NavBar', () => {
  it('renders nav links for authenticated user', () => {
    renderNavBar();
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Movements')).toBeInTheDocument();
    expect(screen.getByText('Profile')).toBeInTheDocument();
  });

  it('shows user email in dropdown', async () => {
    renderNavBar({ email: 'john@example.com' });
    const trigger = screen.getByRole('button', { name: /j/i });
    await userEvent.click(trigger);
    expect(await screen.findByText('john@example.com')).toBeInTheDocument();
  });

  it('shows avatar fallback with first letter of email', () => {
    renderNavBar({ email: 'alice@example.com' });
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders without error when avatarUrl is present', () => {
    expect(() => {
      renderNavBar({ email: 'bob@example.com', avatarUrl: '/avatars/bob.png' });
      const fallback = screen.getByText('B');
      expect(fallback).toBeInTheDocument();
    }).not.toThrow();
  });

  it('uses U as fallback when no email', () => {
    renderNavBar({ email: undefined });
    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('handles unauthenticated state', () => {
    mockUseSession.mockReturnValue({ data: null, status: 'unauthenticated' });
    render(<NavBar />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
  });

  it('highlights active link based on pathname', () => {
    mockUsePathname.mockReturnValue('/dashboard/movements');
    renderNavBar();
    const links = screen.getAllByRole('link');
    const movementsLink = links.find((l) => l.textContent === 'Movements');
    expect(movementsLink?.className).toContain('text-emerald-500');
  });

  it('renders JiuJi Partner branding', () => {
    renderNavBar();
    expect(screen.getByText('JiuJi')).toBeInTheDocument();
    expect(screen.getByText('Partner')).toBeInTheDocument();
  });
});
