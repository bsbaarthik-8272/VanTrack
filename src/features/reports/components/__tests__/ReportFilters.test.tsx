import { act, fireEvent, render } from '@testing-library/react-native';

import { ReportFilters } from '../ReportFilters';

jest.mock('../ReportDateRangePicker', () => ({
  ReportDateRangePicker: () => null,
}));

describe('ReportFilters', () => {
  const renderFilters = (props: Partial<React.ComponentProps<typeof ReportFilters>> = {}) =>
    render(
      <ReportFilters
        dateRange={{
          startDate: '2026-10-01',
          endDate: '2026-10-12',
        }}
        dateRangePreset="custom"
        onDateRangeChange={jest.fn()}
        {...props}
      />,
    );

  it('shows the selected dates in the Date Range button only', async () => {
    const { getByText, getByLabelText, queryByLabelText, queryByText } = await renderFilters({
      dateRangePreset: 'thisMonth',
    });

    expect(getByLabelText('Date Range, 01 Oct – 12 Oct 2026')).toBeTruthy();
    expect(getByText('01 Oct – 12 Oct 2026')).toBeTruthy();
    expect(queryByText('Custom')).toBeNull();
    expect(queryByText('This Month')).toBeNull();
    expect(queryByText('Last Month')).toBeNull();
    expect(queryByLabelText('Quick Range, 01 Oct – 12 Oct 2026')).toBeNull();
  });

  it.each([
    ['Category', 'Category, All', 'onCategoryPress'],
    ['Type', 'Type, All', 'onTypePress'],
    ['Payment Method', 'Payment Method, All', 'onPaymentMethodPress'],
  ] as const)(
    'shows an informational message when the %s filter is tapped',
    async (filterName, accessibilityLabel, callbackName) => {
      const callback = jest.fn();
      const { getByLabelText, getByTestId, getByText } = await renderFilters({
        [callbackName]: callback,
      });

      await fireEvent.press(getByLabelText(accessibilityLabel));

      expect(getByTestId('report-filter-coming-soon')).toBeTruthy();
      expect(
        getByText(`${filterName} filter is static for now and will be implemented soon.`),
      ).toBeTruthy();
      expect(callback).toHaveBeenCalledTimes(1);
    },
  );

  it('dismisses the informational message after five seconds', async () => {
    jest.useFakeTimers();

    try {
      const { getByLabelText, getByTestId, queryByTestId } = await renderFilters();

      await fireEvent.press(getByLabelText('Category, All'));
      expect(getByTestId('report-filter-coming-soon')).toBeTruthy();

      await act(async () => {
        jest.advanceTimersByTime(5000);
      });

      expect(queryByTestId('report-filter-coming-soon')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });
});
