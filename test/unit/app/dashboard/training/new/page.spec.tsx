import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const { mockPush } = vi.hoisted(() => ({ mockPush: vi.fn() }));
const { mockBack } = vi.hoisted(() => ({ mockBack: vi.fn() }));
const { mockRefresh } = vi.hoisted(() => ({ mockRefresh: vi.fn() }));
const { mockUseSession } = vi.hoisted(() => ({ mockUseSession: vi.fn() }));
const { mockToastSuccess } = vi.hoisted(() => ({ mockToastSuccess: vi.fn() }));
const { mockToastError } = vi.hoisted(() => ({ mockToastError: vi.fn() }));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, back: mockBack, refresh: mockRefresh }),
}));
vi.mock('next-auth/react', () => ({ useSession: mockUseSession }));
vi.mock('sonner', () => ({ toast: { success: mockToastSuccess, error: mockToastError } }));

import NewTrainingPage from '@/app/(dashboard)/dashboard/training/new/page';

const movements = [
  { id: 'm1', name: 'Arm Bar' },
  { id: 'm2', name: 'Triangle' },
  { id: 'm3', name: 'Rear Naked Choke' },
];

beforeEach(() => {
  vi.clearAllMocks();
  mockUseSession.mockReturnValue({
    data: { user: { email: 'test@example.com' }, accessToken: 'test-token' },
    status: 'authenticated',
  });
});

describe('NewTrainingPage', () => {
  it('renders the form title', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => movements });
    render(<NewTrainingPage />);
    expect(await screen.findByText('Log New Training')).toBeInTheDocument();
  });

  it('renders session info fields', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => movements });
    render(<NewTrainingPage />);
    expect(await screen.findByLabelText(/date/i)).toBeInTheDocument();
    expect(await screen.findByLabelText(/duration/i)).toBeInTheDocument();
    expect(await screen.findByLabelText(/intensity/i)).toBeInTheDocument();
    expect(await screen.findByLabelText(/notes/i)).toBeInTheDocument();
  });

  it('renders movements section with selector', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => movements });
    render(<NewTrainingPage />);
    expect((await screen.findAllByText('Movements Practiced')).length).toBeGreaterThanOrEqual(1);
    expect((await screen.findAllByRole('button', { name: /add/i })).length).toBeGreaterThanOrEqual(1);
  });

  it('loads movements on mount', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => movements });
    global.fetch = fetchMock;
    render(<NewTrainingPage />);
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('/movements'));
    });
  });

  it('has cancel button that goes back', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => movements });
    render(<NewTrainingPage />);
    const cancel = (await screen.findAllByRole('button', { name: /cancel/i }))[0];
    await userEvent.click(cancel);
    expect(mockBack).toHaveBeenCalled();
  });

  it('submits the form successfully', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => movements })
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) });
    global.fetch = fetchMock;
    render(<NewTrainingPage />);
    await screen.findByLabelText(/date/i);
    await userEvent.click(screen.getAllByRole('button', { name: /save session/i })[0]);
    await waitFor(() => {
      expect(mockToastSuccess).toHaveBeenCalledWith('Training session logged!');
    });
    expect(mockPush).toHaveBeenCalledWith('/dashboard');
    expect(mockRefresh).toHaveBeenCalled();
  });

  it('shows error toast on submission failure', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => movements })
      .mockResolvedValueOnce({ ok: false, json: async () => ({ message: 'Validation failed' }) });
    global.fetch = fetchMock;
    render(<NewTrainingPage />);
    await screen.findByLabelText(/date/i);
    await userEvent.click(screen.getAllByRole('button', { name: /save session/i })[0]);
    await waitFor(() => {
      expect(mockToastError).toHaveBeenCalledWith('Validation failed');
    });
  });
});
