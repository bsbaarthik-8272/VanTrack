import { formatCurrency } from '../currency';

describe('formatCurrency', () => {
  it('formats the supplied currency as an absolute monetary amount', () => {
    expect(formatCurrency(7350, 'INR')).toContain('7,350');
    expect(formatCurrency(-50, 'INR')).toContain('50');
    expect(formatCurrency(-50, 'INR')).not.toMatch(/-/);
  });
});
