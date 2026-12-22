import { collator, dateFormat, numberFormat, relativeTimeFormat } from './intl';

describe('shared Intl formatters', () => {
  afterEach(() => vi.restoreAllMocks());

  it('reuses a formatter for the same locale and options', () => {
    expect(numberFormat('en-GB', { maximumFractionDigits: 1 })).toBe(numberFormat('en-GB', { maximumFractionDigits: 1 }));
    expect(dateFormat('en-GB', { month: 'short' })).toBe(dateFormat('en-GB', { month: 'short' }));
    expect(relativeTimeFormat('en-GB')).toBe(relativeTimeFormat('en-GB'));
    expect(collator('en-GB')).toBe(collator('en-GB'));
  });

  it('keeps locales, options and time zones apart', () => {
    expect(numberFormat('id-ID', { minimumFractionDigits: 1 }).format(8.4)).toBe('8,4');
    expect(numberFormat('en-GB', { minimumFractionDigits: 1 }).format(8.4)).toBe('8.4');
    expect(numberFormat('en-GB', { minimumFractionDigits: 2 }).format(8.4)).toBe('8.40');

    const time = Date.UTC(2026, 0, 1, 12);
    const clock = { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } as const;
    expect(dateFormat('en-GB', { ...clock, timeZone: 'UTC' }).format(time)).toBe('12:00');
    expect(dateFormat('en-GB', { ...clock, timeZone: 'Asia/Yangon' }).format(time)).toBe('18:30');
  });

  it('builds a new device-zone formatter when the device changes zone', () => {
    const offset = vi.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(-480);
    const before = dateFormat('en-GB', { hour: '2-digit' });
    offset.mockReturnValue(-420);
    expect(dateFormat('en-GB', { hour: '2-digit' })).not.toBe(before);
  });

  it('throws on an unknown time zone every time, so callers can fall back', () => {
    expect(() => dateFormat('en-GB', { timeZone: 'Not/AZone' })).toThrow(RangeError);
    expect(() => dateFormat('en-GB', { timeZone: 'Not/AZone' })).toThrow(RangeError);
  });
});
