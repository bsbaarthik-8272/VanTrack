import { useNavigation } from '@react-navigation/native';
import { fireEvent, render } from '@testing-library/react-native';

import { MAIN_ROUTES } from '../../../../shared/constants/routes';
import { useTransactionSearchQuery } from '../../hooks';
import { TransactionsScreen } from '../TransactionsScreen';

jest.mock('react-native-ui-datepicker', () => ({
  __esModule: true,
  useDefaultStyles: () => ({}),
  default: () => null,
}));

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: jest.fn(),
}));

jest.mock('../../hooks', () => ({
  useDebouncedValue: (value: string) => value,
  useTransactionSearchQuery: jest.fn(),
}));

const mockNavigate = jest.fn();

const mockTransaction = {
  id: 123,
  merchant: 'Amazon',
  category: 'Shopping',
  transactionType: 'EXPENSE',
  amount: 1500,
  transactionDate: '2026-09-28T10:30:00',
};

describe('TransactionsScreen navigation', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    (useNavigation as jest.Mock).mockReturnValue({
      navigate: mockNavigate,
    });

    (useTransactionSearchQuery as jest.Mock).mockReturnValue({
      data: {
        pages: [
          {
            transactions: [mockTransaction],
          },
        ],
      },
      isLoading: false,
      isError: false,
      error: null,
      refetch: jest.fn(),
      fetchNextPage: jest.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      isFetchNextPageError: false,
    });
  });

  it('navigates to transaction details with the selected transaction id', async () => {
    const rendered = await render(<TransactionsScreen />);

    const transactionCard = rendered.getByText('Amazon');

    expect(transactionCard).toBeTruthy();

    fireEvent.press(transactionCard);

    expect(mockNavigate).toHaveBeenCalledWith(MAIN_ROUTES.TRANSACTION_DETAILS, {
      transactionId: 123,
    });
  });

  it('navigates to add transaction screen when add transaction is pressed', async () => {
    const rendered = await render(<TransactionsScreen />);

    const addButton = rendered.getByRole('button', {
      name: 'Add transaction',
    });

    fireEvent.press(addButton);

    expect(mockNavigate).toHaveBeenCalledWith(MAIN_ROUTES.ADD_TRANSACTION);
  });
});
