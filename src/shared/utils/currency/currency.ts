const DEFAULT_CURRENCY = 'INR';

const isIsoCurrencyCode = (currency: string): boolean => /^[A-Z]{3}$/.test(currency);

const formatIndianNumber = (amount: number): string => {
  const roundedAmount = Math.round(Math.abs(Number.isFinite(amount) ? amount : 0));
  const digits = String(roundedAmount);

  if (digits.length <= 3) {
    return digits;
  }

  const lastThreeDigits = digits.slice(-3);
  const remainingDigits = digits.slice(0, -3);
  const groupedRemainingDigits = remainingDigits.replace(/\B(?=(\d{2})+(?!\d))/g, ',');

  return `${groupedRemainingDigits},${lastThreeDigits}`;
};

export const formatCurrency = (amount: number, currency = DEFAULT_CURRENCY): string => {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    if (!isIsoCurrencyCode(normalizedCurrency)) {
      throw new Error('Unsupported currency code');
    }

    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Math.abs(amount));
  } catch {
    // Android runtimes without full Intl data can reject locale formatting.
    // Avoid calling Number#toLocaleString here so currency display still works.
    return `₹${formatIndianNumber(amount)}`;
  }
};
