import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { TransactionFilters } from '../TransactionFilters';

const mockUseTheme = jest.fn();

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => mockUseTheme(),
}));

jest.mock('../TransactionFilterSheet', () => {
  const { Text, TouchableOpacity, View } = require('react-native');

  return {
    TransactionFilterSheet: ({
      visible,
      title,
      options,
      selectedValue,
      onSelect,
      onClose,
    }: {
      visible: boolean;
      title: string;
      options: ReadonlyArray<{
        label: string;
        value?: string;
      }>;
      selectedValue?: string;
      onSelect: (value: string) => void;
      onClose: () => void;
    }) => {
      if (!visible) {
        return null;
      }

      return (
        <View testID={`filter-sheet-${title}`}>
          <Text>{title}</Text>

          {options.map((option) => (
            <TouchableOpacity
              key={option.value ?? option.label}
              accessibilityRole="button"
              accessibilityLabel={`Sheet option ${option.label}`}
              accessibilityState={{
                selected: option.value === selectedValue,
              }}
              onPress={() => onSelect(option.value ?? '')}
            >
              <Text>{option.label}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`Close ${title}`}
            onPress={onClose}
          >
            <Text>Close</Text>
          </TouchableOpacity>
        </View>
      );
    },
  };
});

const mockTheme = {
  spacing: {
    xs: 4,
    sm: 8,
    xl: 40,
  },
  radius: {
    full: 999,
  },
  colors: {
    primary: '#2563EB',
    surface: '#FFFFFF',
    border: {
      subtle: '#E5E7EB',
    },
    text: {
      primary: '#111827',
      secondary: '#6B7280',
      inverse: '#FFFFFF',
    },
  },
  typography: {
    caption: {
      fontSize: 12,
      lineHeight: 16,
    },
  },
};

const createDefaultProps = () => ({
  dateRange: 'TODAY' as const,
  sortBy: 'transactionDate' as const,
  sortDirection: 'DESC' as const,
  onTransactionTypeChange: jest.fn(),
  onCategoryChange: jest.fn(),
  onDateRangeChange: jest.fn(),
  onSortChange: jest.fn(),
});

describe('TransactionFilters', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseTheme.mockReturnValue({
      theme: mockTheme,
    });
  });

  describe('rendering', () => {
    it('renders all transaction type filters', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('radio', {
          name: 'All transactions',
        }),
      ).toBeTruthy();

      expect(
        screen.getByRole('radio', {
          name: 'Expense transactions',
        }),
      ).toBeTruthy();

      expect(
        screen.getByRole('radio', {
          name: 'Income transactions',
        }),
      ).toBeTruthy();
    });

    it('renders the category filter', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      ).toBeTruthy();
    });

    it('renders the date range filter', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Select transaction date range',
        }),
      ).toBeTruthy();
    });

    it('renders the sort filter', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      ).toBeTruthy();
    });

    it('displays the selected category', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} category="Food" />);

      expect(screen.getByText('Food')).toBeTruthy();
    });

    it('displays Category when no category is selected', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(screen.getByText('Category')).toBeTruthy();
    });

    it('displays Today when date range is TODAY', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} dateRange="TODAY" />,
      );

      expect(screen.getByText('Today')).toBeTruthy();
    });

    it('displays This Month when date range is THIS_MONTH', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} dateRange="THIS_MONTH" />,
      );

      expect(screen.getByText('This Month')).toBeTruthy();
    });

    it('displays the selected sort label', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} sortBy="amount" sortDirection="DESC" />,
      );

      expect(screen.getByText('Amount: High to Low')).toBeTruthy();
    });

    it('displays Sort when the sort combination is not recognized', async () => {
      const screen = await render(
        <TransactionFilters
          {...createDefaultProps()}
          sortBy={'unknown' as never}
          sortDirection={'unknown' as never}
        />,
      );

      expect(screen.getByText('Sort')).toBeTruthy();
    });
  });

  describe('transaction type filter', () => {
    it('marks All as selected when transactionType is undefined', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} transactionType={undefined} />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'All transactions',
        }).props.accessibilityState.selected,
      ).toBe(true);

      expect(
        screen.getByRole('radio', {
          name: 'Expense transactions',
        }).props.accessibilityState.selected,
      ).toBe(false);

      expect(
        screen.getByRole('radio', {
          name: 'Income transactions',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });

    it('marks Expense as selected when transactionType is EXPENSE', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} transactionType="EXPENSE" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Expense transactions',
        }).props.accessibilityState.selected,
      ).toBe(true);
    });

    it('marks Income as selected when transactionType is INCOME', async () => {
      const screen = await render(
        <TransactionFilters {...createDefaultProps()} transactionType="INCOME" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Income transactions',
        }).props.accessibilityState.selected,
      ).toBe(true);
    });

    it('calls onTransactionTypeChange with undefined when All is pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'All transactions',
        }),
      );

      expect(props.onTransactionTypeChange).toHaveBeenCalledTimes(1);
      expect(props.onTransactionTypeChange).toHaveBeenCalledWith(undefined);
    });

    it('calls onTransactionTypeChange with EXPENSE when Expense is pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Expense transactions',
        }),
      );

      expect(props.onTransactionTypeChange).toHaveBeenCalledTimes(1);
      expect(props.onTransactionTypeChange).toHaveBeenCalledWith('EXPENSE');
    });

    it('calls onTransactionTypeChange with INCOME when Income is pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Income transactions',
        }),
      );

      expect(props.onTransactionTypeChange).toHaveBeenCalledTimes(1);
      expect(props.onTransactionTypeChange).toHaveBeenCalledWith('INCOME');
    });
  });

  describe('category filter', () => {
    it('opens the category sheet when the category filter is pressed', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(screen.queryByTestId('filter-sheet-Select Category')).toBeNull();

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      expect(screen.getByTestId('filter-sheet-Select Category')).toBeTruthy();
    });

    it('marks All Categories selected when no category filter is active', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      expect(
        screen.getByRole('button', {
          name: 'Sheet option All Categories',
        }).props.accessibilityState.selected,
      ).toBe(true);

      expect(
        screen.getByRole('button', {
          name: 'Sheet option Food',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });

    it('passes the selected category to onCategoryChange', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Food',
        }),
      );

      expect(props.onCategoryChange).toHaveBeenCalledTimes(1);
      expect(props.onCategoryChange).toHaveBeenCalledWith('FOOD');
    });

    it('converts an empty category selection to undefined', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option All Categories',
        }),
      );

      expect(props.onCategoryChange).toHaveBeenCalledTimes(1);
      expect(props.onCategoryChange).toHaveBeenCalledWith(undefined);
    });

    it('closes the category sheet when close is pressed', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      expect(screen.getByTestId('filter-sheet-Select Category')).toBeTruthy();

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Close Select Category',
        }),
      );

      expect(screen.queryByTestId('filter-sheet-Select Category')).toBeNull();
    });
  });

  describe('date range filter', () => {
    it('changes TODAY to THIS_MONTH when pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} dateRange="TODAY" />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction date range',
        }),
      );

      expect(props.onDateRangeChange).toHaveBeenCalledTimes(1);
      expect(props.onDateRangeChange).toHaveBeenCalledWith('THIS_MONTH');
    });

    it('changes THIS_MONTH to TODAY when pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} dateRange="THIS_MONTH" />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction date range',
        }),
      );

      expect(props.onDateRangeChange).toHaveBeenCalledTimes(1);
      expect(props.onDateRangeChange).toHaveBeenCalledWith('TODAY');
    });
  });

  describe('sort filter', () => {
    it('opens the sort sheet when the sort filter is pressed', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(screen.queryByTestId('filter-sheet-Sort Transactions')).toBeNull();

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      expect(screen.getByTestId('filter-sheet-Sort Transactions')).toBeTruthy();
    });

    it('selects Newest first correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Newest first',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('transactionDate', 'DESC');
    });

    it('selects Oldest first correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Oldest first',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('transactionDate', 'ASC');
    });

    it('selects Amount: High to Low correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Amount: High to Low',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('amount', 'DESC');
    });

    it('selects Amount: Low to High correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Amount: Low to High',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('amount', 'ASC');
    });

    it('selects Merchant: A to Z correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Merchant: A to Z',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('merchant', 'ASC');
    });

    it('selects Merchant: Z to A correctly', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilters {...props} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Sheet option Merchant: Z to A',
        }),
      );

      expect(props.onSortChange).toHaveBeenCalledTimes(1);
      expect(props.onSortChange).toHaveBeenCalledWith('merchant', 'DESC');
    });

    it('closes the sort sheet when close is pressed', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      expect(screen.getByTestId('filter-sheet-Sort Transactions')).toBeTruthy();

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Close Sort Transactions',
        }),
      );

      expect(screen.queryByTestId('filter-sheet-Sort Transactions')).toBeNull();
    });
  });

  describe('accessibility state', () => {
    it('marks the category sheet button as collapsed initially', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }).props.accessibilityState.expanded,
      ).toBe(false);
    });

    it('marks the category sheet button as expanded when opened', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }),
      );

      expect(
        screen.getByRole('button', {
          name: 'Select transaction category',
        }).props.accessibilityState.expanded,
      ).toBe(true);
    });

    it('marks the sort sheet button as collapsed initially', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }).props.accessibilityState.expanded,
      ).toBe(false);
    });

    it('marks the sort sheet button as expanded when opened', async () => {
      const screen = await render(<TransactionFilters {...createDefaultProps()} />);

      await fireEvent.press(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }),
      );

      expect(
        screen.getByRole('button', {
          name: 'Select transaction sort order',
        }).props.accessibilityState.expanded,
      ).toBe(true);
    });
  });
});
