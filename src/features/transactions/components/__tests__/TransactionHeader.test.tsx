import { fireEvent, render } from '@testing-library/react-native';

import { TransactionsHeader } from '../TransactionsHeader';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        surface: '#FFFFFF',
        border: {
          subtle: '#E5E7EB',
        },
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
      radius: {
        card: 8,
      },
      typography: {
        display: {
          fontSize: 32,
          lineHeight: 39,
        },
        caption: {
          fontSize: 12,
          lineHeight: 16,
        },
      },
      shadows: {
        sm: {
          shadowColor: '#000000',
          shadowOffset: {
            width: 0,
            height: 1,
          },
          shadowOpacity: 0.1,
          shadowRadius: 2,
          elevation: 2,
        },
      },
    },
  }),
}));

jest.mock('../../../../assets/svg', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    BackIcon: ({ width, height }: { width: number; height: number }) =>
      React.createElement(View, {
        testID: 'transaction-header-back-icon',
        style: {
          width,
          height,
        },
      }),
  };
});

jest.mock('../../../../shared/components', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    AppText: ({ children, ...props }: { children: React.ReactNode; [key: string]: unknown }) =>
      React.createElement(Text, props, children),
  };
});

describe('TransactionsHeader', () => {
  const renderHeader = async (onBackPress?: () => void) => {
    return await render(<TransactionsHeader onBackPress={onBackPress} />);
  };

  describe('rendering', () => {
    it('renders the transactions header', async () => {
      const { getByLabelText } = await renderHeader();

      expect(getByLabelText('Transactions')).toBeTruthy();
    });

    it('renders the title', async () => {
      const { getByText } = await renderHeader();

      expect(getByText('Transactions')).toBeTruthy();
    });

    it('renders the subtitle', async () => {
      const { getByText } = await renderHeader();

      expect(getByText('Manage your expenses with fast search and filters')).toBeTruthy();
    });

    it('renders the back button', async () => {
      const { getByRole } = await renderHeader();

      expect(
        getByRole('button', {
          name: 'Go back',
        }),
      ).toBeTruthy();
    });

    it('renders the back icon', async () => {
      const { getByTestId } = await renderHeader();

      expect(getByTestId('transaction-header-back-icon')).toBeTruthy();
    });
  });

  describe('back button behavior', () => {
    it('calls onBackPress when the back button is pressed', async () => {
      const onBackPress = jest.fn();

      const { getByRole } = await renderHeader(onBackPress);

      fireEvent.press(
        getByRole('button', {
          name: 'Go back',
        }),
      );

      expect(onBackPress).toHaveBeenCalledTimes(1);
    });

    it('does not fail when onBackPress is not provided', async () => {
      const { getByRole } = await renderHeader();

      expect(() => {
        fireEvent.press(
          getByRole('button', {
            name: 'Go back',
          }),
        );
      }).not.toThrow();
    });
  });

  describe('accessibility', () => {
    it('provides the correct header accessibility role', async () => {
      const { getByRole } = await renderHeader();

      expect(getByRole('header')).toBeTruthy();
    });

    it('provides the correct header accessibility label', async () => {
      const { getByRole } = await renderHeader();

      expect(getByRole('header').props.accessibilityLabel).toBe('Transactions');
    });

    it('provides the correct back button accessibility role', async () => {
      const { getByRole } = await renderHeader();

      expect(
        getByRole('button', {
          name: 'Go back',
        }),
      ).toBeTruthy();
    });

    it('provides the correct back button accessibility label', async () => {
      const { getByLabelText } = await renderHeader();

      expect(getByLabelText('Go back')).toBeTruthy();
    });

    it('provides the correct back button accessibility hint', async () => {
      const { getByLabelText } = await renderHeader();

      expect(getByLabelText('Go back').props.accessibilityHint).toBe(
        'Returns to the previous screen',
      );
    });
  });

  describe('text configuration', () => {
    it('limits the title to one line', async () => {
      const { getByText } = await renderHeader();

      expect(getByText('Transactions').props.numberOfLines).toBe(1);
    });

    it('limits the subtitle to two lines', async () => {
      const { getByText } = await renderHeader();

      expect(
        getByText('Manage your expenses with fast search and filters').props.numberOfLines,
      ).toBe(2);
    });
  });

  describe('back icon configuration', () => {
    it('renders the back icon with the expected dimensions', async () => {
      const { getByTestId } = await renderHeader();

      const icon = getByTestId('transaction-header-back-icon');

      expect(icon.props.style).toEqual(
        expect.objectContaining({
          width: 22,
          height: 18,
        }),
      );
    });
  });
});
