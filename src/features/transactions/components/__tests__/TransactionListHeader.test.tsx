import { render } from '@testing-library/react-native';

import { TransactionListHeader } from '../TransactionListHeader';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        text: {
          heading: '#111827',
          primary: '#111827',
          secondary: '#6B7280',
        },
      },

      spacing: {
        xs: 4,
        sm: 8,
        md: 16,
      },

      typography: {
        heading3: {
          fontSize: 18,
          lineHeight: 24,
        },

        bodySmall: {
          fontSize: 14,
          lineHeight: 20,
        },
      },
    },
  }),
}));

jest.mock('../../../../shared/components/text', () => ({
  AppText: ({
    children,
    accessibilityRole,
  }: {
    children?: React.ReactNode;
    accessibilityRole?: string;
  }) => {
    const { Text } = require('react-native');

    return <Text accessibilityRole={accessibilityRole as never}>{children}</Text>;
  },
}));

describe('TransactionListHeader', () => {
  it('renders the default title', async () => {
    const { getByText } = await render(<TransactionListHeader />);

    expect(getByText('Transactions')).toBeTruthy();
  });

  it('renders a custom title', async () => {
    const { getByText } = await render(<TransactionListHeader title="Recent Transactions" />);

    expect(getByText('Recent Transactions')).toBeTruthy();
  });

  it('renders the transaction count when count is provided', async () => {
    const { getByText } = await render(<TransactionListHeader title="Transactions" count={12} />);

    expect(getByText('12')).toBeTruthy();
  });

  it('renders a zero count correctly', async () => {
    const { getByText } = await render(<TransactionListHeader title="Transactions" count={0} />);

    expect(getByText('0')).toBeTruthy();
  });

  it('does not render the count when count is undefined', async () => {
    const { queryByText } = await render(<TransactionListHeader title="Transactions" />);

    expect(queryByText('0')).toBeNull();

    expect(queryByText('12')).toBeNull();
  });

  it('renders the title with header accessibility role', async () => {
    const { getByRole } = await render(<TransactionListHeader title="Transactions" />);

    expect(getByRole('header')).toBeTruthy();
  });

  it('renders the count with text accessibility role', async () => {
    const { getByRole } = await render(<TransactionListHeader title="Transactions" count={25} />);

    expect(getByRole('text')).toBeTruthy();
  });

  it('renders both title and count together', async () => {
    const { getByText } = await render(
      <TransactionListHeader title="All Transactions" count={25} />,
    );

    expect(getByText('All Transactions')).toBeTruthy();

    expect(getByText('25')).toBeTruthy();
  });
});
