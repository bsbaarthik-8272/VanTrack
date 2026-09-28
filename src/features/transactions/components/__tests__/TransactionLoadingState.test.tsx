import { render } from '@testing-library/react-native';

import { TransactionLoadingState } from '../TransactionLoadingState';

jest.mock('../../../../shared/components/loaders', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    LoadingIndicator: ({
      accessibilityLabel,
      style,
    }: {
      accessibilityLabel?: string;
      style?: unknown;
    }) =>
      React.createElement(View, {
        testID: 'transaction-loading-indicator',
        accessibilityLabel,
        style,
      }),
  };
});

describe('TransactionLoadingState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders the loading indicator', async () => {
      const { getByTestId } = await render(<TransactionLoadingState />);

      expect(getByTestId('transaction-loading-indicator')).toBeTruthy();
    });

    it('renders with the loading transactions accessibility label', async () => {
      const { getByLabelText } = await render(<TransactionLoadingState />);

      expect(getByLabelText('Loading transactions')).toBeTruthy();
    });
  });

  describe('style', () => {
    it('passes the provided style to the loading indicator', async () => {
      const style = {
        marginTop: 24,
        paddingHorizontal: 16,
      };

      const { getByTestId } = await render(<TransactionLoadingState style={style} />);

      expect(getByTestId('transaction-loading-indicator').props.style).toEqual(style);
    });

    it('does not require a style prop', async () => {
      const { getByTestId } = await render(<TransactionLoadingState />);

      expect(getByTestId('transaction-loading-indicator').props.style).toBeUndefined();
    });
  });

  describe('accessibility', () => {
    it('uses the correct accessibility label', async () => {
      const { getByTestId } = await render(<TransactionLoadingState />);

      expect(getByTestId('transaction-loading-indicator').props.accessibilityLabel).toBe(
        'Loading transactions',
      );
    });
  });
});
