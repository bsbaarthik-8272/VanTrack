import { fireEvent, render } from '@testing-library/react-native';

import { TransactionSearchBar } from '../TransactionSearchBar';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      dimensions: {
        searchHeight: 48,
      },
      spacing: {
        md: 16,
      },
      colors: {
        surface: '#FFFFFF',
        border: {
          subtle: '#E5E7EB',
        },
        text: {
          primary: '#111827',
          secondary: '#6B7280',
        },
      },
      radius: {
        card: 8,
      },
      typography: {
        bodySmall: {
          fontSize: 14,
          lineHeight: 20,
        },
      },
    },
  }),
}));

describe('TransactionSearchBar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderSearchBar = async (
    props: Partial<React.ComponentProps<typeof TransactionSearchBar>> = {},
  ) => {
    return await render(<TransactionSearchBar value="" onChangeText={jest.fn()} {...props} />);
  };

  describe('rendering', () => {
    it('renders the search input', async () => {
      const { getByTestId } = await renderSearchBar();

      expect(getByTestId('transaction-search-input')).toBeTruthy();
    });

    it('renders the default placeholder', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.placeholder).toBe('Search merchants...');
    });

    it('renders a custom placeholder', async () => {
      const { getByTestId } = await renderSearchBar({
        placeholder: 'Search transactions',
      });

      const input = getByTestId('transaction-search-input');

      expect(input.props.placeholder).toBe('Search transactions');
    });

    it('renders the provided value', async () => {
      const { getByTestId } = await renderSearchBar({
        value: 'Amazon',
      });

      const input = getByTestId('transaction-search-input');

      expect(input.props.value).toBe('Amazon');
    });
  });

  describe('search behavior', () => {
    it('calls onChangeText when the search value changes', async () => {
      const onChangeText = jest.fn();

      const { getByTestId } = await renderSearchBar({
        onChangeText,
      });

      const input = getByTestId('transaction-search-input');

      await fireEvent.changeText(input, 'Amazon');

      expect(onChangeText).toHaveBeenCalledTimes(1);
      expect(onChangeText).toHaveBeenCalledWith('Amazon');
    });

    it('passes the latest search value to onChangeText', async () => {
      const onChangeText = jest.fn();

      const { getByTestId } = await renderSearchBar({
        onChangeText,
      });

      const input = getByTestId('transaction-search-input');

      await fireEvent.changeText(input, 'Amazon');
      await fireEvent.changeText(input, 'Amazon India');
      await fireEvent.changeText(input, 'Amazon India Mall');

      expect(onChangeText).toHaveBeenLastCalledWith('Amazon India Mall');
    });
  });

  describe('accessibility', () => {
    it('provides the correct accessibility label', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.accessibilityLabel).toBe('Search transactions');
    });

    it('provides the correct accessibility hint', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.accessibilityHint).toBe('Search transactions by merchant');
    });
  });

  describe('input configuration', () => {
    it('disables automatic capitalization', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.autoCapitalize).toBe('none');
    });

    it('disables automatic correction', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.autoCorrect).toBe(false);
    });

    it('uses the search return key type', async () => {
      const { getByTestId } = await renderSearchBar();

      const input = getByTestId('transaction-search-input');

      expect(input.props.returnKeyType).toBe('search');
    });
  });

  describe('additional props', () => {
    it('passes additional TextInput props to the input', async () => {
      const { getByTestId } = await renderSearchBar({
        keyboardType: 'email-address',
        maxLength: 50,
        editable: false,
      });

      const input = getByTestId('transaction-search-input');

      expect(input.props.keyboardType).toBe('email-address');

      expect(input.props.maxLength).toBe(50);

      expect(input.props.editable).toBe(false);
    });
  });

  describe('controlled input', () => {
    it('updates the displayed value after rerender', async () => {
      const onChangeText = jest.fn();

      const { getByTestId, rerender } = await renderSearchBar({
        value: '',
        onChangeText,
      });

      expect(getByTestId('transaction-search-input').props.value).toBe('');

      await rerender(<TransactionSearchBar value="Swiggy" onChangeText={onChangeText} />);

      expect(getByTestId('transaction-search-input').props.value).toBe('Swiggy');
    });
  });
});
