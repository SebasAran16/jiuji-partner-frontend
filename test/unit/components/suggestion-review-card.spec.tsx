import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockFetch = vi.fn();

const { mockToastSuccess, mockToastError } = vi.hoisted(() => ({
  mockToastSuccess: vi.fn(),
  mockToastError: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: { success: mockToastSuccess, error: mockToastError },
}));

import { SuggestionReviewCard } from '@/components/suggestion-review-card';

const pendingSuggestion = (overrides: Record<string, any> = {}) => ({
  id: 'sug-1',
  name: 'Berimbolo',
  description: 'Inverted back-take from de la Riva.',
  category: null,
  type: null,
  gi: null,
  confidence: 0.82,
  videoId: 'video-1',
  timestampStart: 120,
  timestampEnd: 150,
  status: 'PENDING',
  createdAt: '2026-06-12T10:00:00Z',
  ...overrides,
});

function renderCard(overrides: Record<string, any> = {}) {
  const onReviewed = vi.fn();
  render(
    <SuggestionReviewCard
      suggestion={pendingSuggestion(overrides) as any}
      token="test-token"
      onReviewed={onReviewed}
    />,
  );
  return { onReviewed };
}

beforeEach(() => {
  vi.clearAllMocks();
  global.fetch = mockFetch;
});

describe('SuggestionReviewCard', () => {
  it('renders the AI proposal with editable name and description', () => {
    renderCard();
    expect(screen.getByLabelText('Name')).toHaveValue('Berimbolo');
    expect(screen.getByLabelText('Description')).toHaveValue(
      'Inverted back-take from de la Riva.',
    );
    expect(screen.getByText('AI 82%')).toBeInTheDocument();
  });

  it('blocks approval until category and type are filled', async () => {
    renderCard();
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    expect(mockToastError).toHaveBeenCalledWith(
      'Category and type are required to approve.',
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('approves with admin edits taking precedence over the AI proposal', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });
    const { onReviewed } = renderCard();

    const name = screen.getByLabelText('Name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Berimbolo (DLR)');
    await userEvent.type(screen.getByLabelText('Category *'), 'sweep');
    await userEvent.type(screen.getByLabelText('Type *'), 'transition');
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() => expect(onReviewed).toHaveBeenCalled());

    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toContain('/movement-suggestions/sug-1/approve');
    expect(init.method).toBe('POST');
    const body = JSON.parse(init.body);
    expect(body).toMatchObject({
      name: 'Berimbolo (DLR)',
      category: 'sweep',
      type: 'transition',
      minBelt: 'WHITE',
      gi: true,
    });
    expect(mockToastSuccess).toHaveBeenCalled();
  });

  it('declines without requiring any fields', async () => {
    mockFetch.mockResolvedValue({ ok: true, json: async () => ({}) });
    const { onReviewed } = renderCard();

    await userEvent.click(screen.getByRole('button', { name: 'Decline' }));

    await waitFor(() => expect(onReviewed).toHaveBeenCalled());
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toContain('/movement-suggestions/sug-1/decline');
    expect(init.method).toBe('POST');
  });

  it('surfaces a server error and does not advance', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'Suggestion is already DECLINED' }),
    });
    const { onReviewed } = renderCard();

    await userEvent.type(screen.getByLabelText('Category *'), 'sweep');
    await userEvent.type(screen.getByLabelText('Type *'), 'transition');
    await userEvent.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith('Suggestion is already DECLINED'),
    );
    expect(onReviewed).not.toHaveBeenCalled();
  });

  it('loads similar movements on demand', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => [
        { movementId: 'm1', name: 'Back Take', description: null, score: 0.74 },
      ],
    });
    renderCard();

    await userEvent.click(
      screen.getByRole('button', { name: /show similar movements/i }),
    );

    await waitFor(() =>
      expect(screen.getByText('Back Take')).toBeInTheDocument(),
    );
    expect(screen.getByText('74% match')).toBeInTheDocument();
    expect(mockFetch.mock.calls[0][0]).toContain('/movements/similar?name=Berimbolo');
  });

  it('renders a read-only view for already-reviewed suggestions', () => {
    renderCard({ status: 'APPROVED' });
    expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
    expect(screen.getByText('APPROVED')).toBeInTheDocument();
  });
});
