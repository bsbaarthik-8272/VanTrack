import { fireEvent, render } from '@testing-library/react-native';

import { TransactionsHeader } from '../TransactionsHeader';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        surface: '#FFFFFF',
        text: {
          heading: '#111827',
          secondary: '#6B7280',
        },
      },
      typography: {
        display: {
          fontSize: 32,
          lineHeight: 38,
          fontWeight: '700',
        },
        caption: {
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '400',
        },
      },
      spacing: {
        xs: 4,
      },
      shadows: {
        sm: {},
      },
    },
  }),
}));

jest.mock('../../../../shared/components', () => {
  const { Text } = require('react-native');

  return {
    AppText: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) => (
      <Text {...props}>{children}</Text>
    ),
  };
});

jest.mock('../../../../assets/svg', () => {
  const { View } = require('react-native');

  return {
    BackIcon: (props: Record<string, unknown>) => <View testID="back-icon" {...props} />,
  };
});

describe('TransactionsHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the transactions header', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('header')).toBeTruthy();
    });

    it('renders the title', async () => {
      const { getByText } = await render(<TransactionsHeader />);

      expect(getByText('Transactions')).toBeTruthy();
    });

    it('renders the subtitle', async () => {
      const { getByText } = await render(<TransactionsHeader />);

      expect(getByText('Manage your expenses with fast search and filters')).toBeTruthy();
    });

    it('renders the back button', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('button')).toBeTruthy();
    });

    it('renders the back icon', async () => {
      const { getByTestId } = await render(<TransactionsHeader />);

      expect(getByTestId('back-icon')).toBeTruthy();
    });
  });

  describe('back button behavior', () => {
    it('calls onBackPress when the back button is pressed', async () => {
      const onBackPress = jest.fn();

      const { getByRole } = await render(<TransactionsHeader onBackPress={onBackPress} />);

      await fireEvent.press(getByRole('button'));

      expect(onBackPress).toHaveBeenCalledTimes(1);
    });

    it('does not fail when onBackPress is not provided', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(() => {
        fireEvent.press(getByRole('button'));
      }).not.toThrow();
    });
  });

  describe('accessibility', () => {
    it('provides the correct header accessibility role', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('header')).toBeTruthy();
    });

    it('provides the correct header accessibility label', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('header').props.accessibilityLabel).toBe('Transactions');
    });

    it('provides the correct back button accessibility role', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('button')).toBeTruthy();
      expect(getByRole('button').props.accessibilityRole).toBe('button');
    });

    it('provides the correct back button accessibility label', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('button').props.accessibilityLabel).toBe('Go back');
    });

    it('provides the correct back button accessibility hint', async () => {
      const { getByRole } = await render(<TransactionsHeader />);

      expect(getByRole('button').props.accessibilityHint).toBe('Returns to the previous screen');
    });
  });

  describe('text configuration', () => {
    it('limits the title to one line', async () => {
      const { getByText } = await render(<TransactionsHeader />);

      const title = getByText('Transactions');

      expect(title.props.numberOfLines).toBe(1);
    });

    it('limits the subtitle to two lines', async () => {
      const { getByText } = await render(<TransactionsHeader />);

      const subtitle = getByText('Manage your expenses with fast search and filters');

      expect(subtitle.props.numberOfLines).toBe(2);
    });
  });

  describe('back icon configuration', () => {
    it('renders the back icon with the expected dimensions', async () => {
      const { getByTestId } = await render(<TransactionsHeader />);

      const icon = getByTestId('back-icon');

      expect(icon.props.width).toBe(22);
      expect(icon.props.height).toBe(18);
    });
  });
});
