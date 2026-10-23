import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from '@/components/ui/input';

describe('Input', () => {
  describe('password type', () => {
    function renderPassword(props: Record<string, unknown> = {}) {
      render(
        <>
          <label htmlFor="pw">Password</label>
          <Input id="pw" type="password" defaultValue="s3cret!" {...props} />
        </>,
      );
      return screen.getByLabelText(/password/i) as HTMLInputElement;
    }

    it('starts hidden with a show toggle', () => {
      const input = renderPassword();
      expect(input.type).toBe('password');
      const toggle = screen.getByRole('button', { name: /show password/i });
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
    });

    it('reveals and re-hides the password when the eye is clicked', async () => {
      const input = renderPassword();

      await userEvent.click(screen.getByRole('button', { name: /show password/i }));
      expect(input.type).toBe('text');
      expect(input.value).toBe('s3cret!');
      const hide = screen.getByRole('button', { name: /hide password/i });
      expect(hide).toHaveAttribute('aria-pressed', 'true');

      await userEvent.click(hide);
      expect(input.type).toBe('password');
    });

    it('does not submit the surrounding form', async () => {
      let submitted = false;
      render(
        <form onSubmit={(e) => { e.preventDefault(); submitted = true; }}>
          <Input type="password" aria-label="pw" />
        </form>,
      );
      await userEvent.click(screen.getByRole('button', { name: /show password/i }));
      expect(submitted).toBe(false);
    });

    it('disables the toggle when the input is disabled', () => {
      renderPassword({ disabled: true });
      expect(screen.getByRole('button', { name: /show password/i })).toBeDisabled();
    });
  });

  it('renders no toggle for non-password inputs', () => {
    render(<Input type="email" aria-label="email" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
