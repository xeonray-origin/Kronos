import { ZodError } from 'zod';
import {
  focusSessionRangeValidator,
  parseRangeBoundary,
} from '@/utils/validators/focus-session.validator';

const firstMessage = (errors: unknown) => (errors as ZodError<unknown>).issues[0]?.message;

describe('focusSessionRangeValidator', () => {
  it('accepts date-only boundaries', () => {
    expect(
      focusSessionRangeValidator.validate({ from: '2026-01-01', to: '2026-01-31' }).isValid,
    ).toBe(true);
  });

  it('accepts ISO datetime boundaries', () => {
    const result = focusSessionRangeValidator.validate({
      from: '2026-01-01T00:00:00.000Z',
      to: '2026-01-02T00:00:00+02:00',
    });
    expect(result.isValid).toBe(true);
  });

  it('accepts exactly 90 days', () => {
    expect(
      focusSessionRangeValidator.validate({ from: '2026-01-01', to: '2026-03-31' }).isValid,
    ).toBe(true);
  });

  it('rejects ranges over 90 days', () => {
    const result = focusSessionRangeValidator.validate({ from: '2026-01-01', to: '2026-04-01' });
    expect(result.isValid).toBe(false);
    expect(firstMessage(result.errors)).toBe('Range must not exceed 90 days');
  });

  it('rejects from after to', () => {
    const result = focusSessionRangeValidator.validate({ from: '2026-02-01', to: '2026-01-01' });
    expect(firstMessage(result.errors)).toBe('from must not be after to');
  });

  it('rejects missing boundaries', () => {
    const result = focusSessionRangeValidator.validate({});
    expect(result.isValid).toBe(false);
    expect(firstMessage(result.errors)).toBe('from is required');
  });

  it.each(['yesterday', '2026-13-45', '2026-01-01 10:00', ''])('rejects %p', (value) => {
    const result = focusSessionRangeValidator.validate({ from: value, to: '2026-01-02' });
    expect(result.isValid).toBe(false);
    expect(firstMessage(result.errors)).toBe('from must be an ISO 8601 date');
  });
});

describe('parseRangeBoundary', () => {
  it('returns the start of day for date-only values', () => {
    expect(parseRangeBoundary('2026-01-31').toISOString()).toBe('2026-01-31T00:00:00.000Z');
  });

  it('extends date-only end boundaries to the end of the day', () => {
    expect(parseRangeBoundary('2026-01-31', true).toISOString()).toBe('2026-01-31T23:59:59.999Z');
  });

  it('leaves datetime end boundaries untouched', () => {
    expect(parseRangeBoundary('2026-01-31T10:00:00.000Z', true).toISOString()).toBe(
      '2026-01-31T10:00:00.000Z',
    );
  });
});
