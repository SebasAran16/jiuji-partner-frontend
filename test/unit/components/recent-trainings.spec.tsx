import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockFetch = vi.fn();

const { mockUseSession } = vi.hoisted(() => ({ mockUseSession: vi.fn() }));

vi.mock('next-auth/react', () => ({ useSession: mockUseSession }));

import { RecentTrainings } from '@/components/recent-trainings';

beforeEach(() => {
  vi.clearAllMocks();
  mockUseSession.mockReturnValue({
    data: { user: { email: 'test@example.com' }, accessToken: 'test-token' },
    status: 'authenticated',
  });
  global.fetch = mockFetch;
});

function buildTrainingPage(overrides: Record<string, any> = {}) {
  return {
    data: [
      {
        id: '1',
        date: '2026-06-01T10:00:00Z',
        durationMinutes: 90,
        intensityFeeling: 8,
        notes: 'Felt great',
        movements: [
          { id: 'm1', timeSpentMinutes: 15, notes: null, movement: { id: 'm1', name: 'Arm Bar' } },
          { id: 'm2', timeSpentMinutes: 20, notes: null, movement: { id: 'm2', name: 'Triangle' } },
        ],
      },
    ],
    total: 1,
    page: 1,
    perPage: 5,
    totalPages: 1,
    ...overrides,
  };
}

describe('RecentTrainings', () => {
  it('shows loading state initially', () => {
    mockFetch.mockReturnValue(new Promise(() => {}));
    render(<RecentTrainings />);
    expect(screen.getByText('Loading trainings...')).toBeInTheDocument();
  });

  it('shows empty state when no trainings', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => buildTrainingPage({ data: [], total: 0, totalPages: 0 }),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText('No trainings logged yet.')).toBeInTheDocument();
    });
  });

  it('renders training sessions with date, duration, intensity', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => buildTrainingPage(),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText(/90 min/)).toBeInTheDocument();
      expect(screen.getByText(/Intensity 8\/10/)).toBeInTheDocument();
    });
  });

  it('renders movement tags', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => buildTrainingPage(),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      const armBar = screen.getByText(/Arm Bar/);
      expect(armBar).toBeInTheDocument();
    });
  });

  it('renders movement time when present', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => buildTrainingPage(),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText(/Arm Bar \(15m\)/)).toBeInTheDocument();
    });
  });

  it('shows pagination when multiple pages', async () => {
    const data = Array.from({ length: 5 }, (_, i) => ({
      id: String(i + 1),
      date: '2026-06-01T10:00:00Z',
      durationMinutes: 60,
      intensityFeeling: 5,
      notes: null,
      movements: [],
    }));
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data,
        total: 12,
        page: 1,
        perPage: 5,
        totalPages: 3,
      }),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /previous/i })).toBeDisabled();
  });

  it('navigates pages on button click', async () => {
    const firstPage = Array.from({ length: 5 }, (_, i) => ({
      id: String(i + 1),
      date: '2026-06-01T10:00:00Z',
      durationMinutes: 60,
      intensityFeeling: 5,
      notes: null,
      movements: [],
    }));
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: firstPage,
        total: 12,
        page: 1,
        perPage: 5,
        totalPages: 3,
      }),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    });
    await userEvent.click(screen.getByRole('button', { name: /next/i }));
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });

  it('does not render pagination when only one page', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => buildTrainingPage(),
    });
    render(<RecentTrainings />);
    await waitFor(() => {
      expect(screen.getByText('Recent Trainings')).toBeInTheDocument();
    });
    expect(screen.queryByRole('button', { name: /next/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument();
  });
});
