import { describe, it, expect } from 'vitest';
import { cn, formatLabel } from '@/lib/utils';

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible');
  });

  it('handles undefined and null', () => {
    expect(cn('a', undefined, null, 'b')).toBe('a b');
  });

  it('merges tailwind classes correctly', () => {
    expect(cn('px-4 py-2', 'px-6')).toBe('py-2 px-6');
  });

  it('accepts no arguments', () => {
    expect(cn()).toBe('');
  });
});

describe('formatLabel', () => {
  it('converts simple uppercase to title case', () => {
    expect(formatLabel('WHITE')).toBe('White');
  });

  it('converts snake case to title case', () => {
    expect(formatLabel('TECHNICAL_DEVELOPMENT')).toBe('Technical Development');
  });

  it('handles single word', () => {
    expect(formatLabel('blue')).toBe('Blue');
  });

  it('handles mixed case snake case', () => {
    expect(formatLabel('arm_bar_from_guard')).toBe('Arm Bar From Guard');
  });

  it('handles empty string', () => {
    expect(formatLabel('')).toBe('');
  });
});
