import { formatCurrency } from '../currency';

describe('formatCurrency', () => {
  it('formats the supplied currency as an absolute monetary amount', () => {
    expect(formatCurrency(7350, 'INR')).toContain('7,350');
    expect(formatCurrency(-50, 'INR')).toContain('50');
    expect(formatCurrency(-50, 'INR')).not.toMatch(/-/);
  });

  it('uses a safe INR fallback for an invalid backend currency value', () => {
    expect(formatCurrency(24800, '₹')).toBe('₹24,800');
  });

  it('formats fallback values without locale APIs', () => {
    const numberFormat = Intl.NumberFormat;
    Intl.NumberFormat = jest.fn(() => {
      throw new Error('Intl data unavailable');
    }) as unknown as typeof Intl.NumberFormat;

    expect(formatCurrency(1234567, 'INR')).toBe('₹12,34,567');

    Intl.NumberFormat = numberFormat;
  });
});
