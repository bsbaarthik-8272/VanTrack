import { fireEvent, render } from '@testing-library/react-native';

import { TransactionPagination } from '../TransactionPagination';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      spacing: {
        md: 16,
      },
      dimensions: {
        buttonHeight: 48,
      },
      colors: {
        text: {
          secondary: '#6B7280',
        },
      },
    },
  }),
}));

jest.mock('../../../../shared/components/buttons', () => {
  const React = require('react');
  const { Text, TouchableOpacity, View } = require('react-native');

  return {
    AppButton: ({
      children,
      disabled = false,
      onPress,
      accessibilityLabel,
      style,
    }: {
      children: React.ReactNode;
      disabled?: boolean;
      onPress: () => void;
      accessibilityLabel?: string;
      style?: unknown;
    }) =>
      React.createElement(
        View,
        {
          testID:
            accessibilityLabel === 'Go to previous page'
              ? 'previous-button-container'
              : 'next-button-container',
        },
        React.createElement(
          Text,
          {
            testID:
              accessibilityLabel === 'Go to previous page'
                ? 'previous-button-disabled'
                : 'next-button-disabled',
          },
          String(Boolean(disabled)),
        ),
        React.createElement(
          TouchableOpacity,
          {
            accessibilityRole: 'button',
            accessibilityLabel,
            disabled,
            onPress,
            style,
          },
          React.createElement(Text, null, children),
        ),
      ),
  };
});

jest.mock('../../../../shared/components/text', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    AppText: ({
      children,
      accessibilityRole,
      style,
    }: {
      children: React.ReactNode;
      accessibilityRole?: string;
      style?: unknown;
    }) =>
      React.createElement(
        Text,
        {
          accessibilityRole,
          style,
        },
        children,
      ),
  };
});

describe('TransactionPagination', () => {
  const createDefaultProps = () => ({
    currentPage: 2,
    totalPages: 5,
    onPrevious: jest.fn(),
    onNext: jest.fn(),
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders previous button, page information and next button', async () => {
      const props = createDefaultProps();

      const { getByText } = await render(<TransactionPagination {...props} />);

      expect(getByText('Previous')).toBeTruthy();
      expect(getByText('Page 2 of 5')).toBeTruthy();
      expect(getByText('Next')).toBeTruthy();
    });

    it('renders the correct current page and total pages', async () => {
      const { getByText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={3} totalPages={8} />,
      );

      expect(getByText('Page 3 of 8')).toBeTruthy();
    });

    it('returns null when totalPages is 1', async () => {
      const { queryByText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={1} totalPages={1} />,
      );

      expect(queryByText('Previous')).toBeNull();
      expect(queryByText('Page 1 of 1')).toBeNull();
      expect(queryByText('Next')).toBeNull();
    });

    it('returns null when totalPages is 0', async () => {
      const { queryByText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={1} totalPages={0} />,
      );

      expect(queryByText('Previous')).toBeNull();
      expect(queryByText('Next')).toBeNull();
    });

    it('returns null when totalPages is negative', async () => {
      const { queryByText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={1} totalPages={-1} />,
      );

      expect(queryByText('Previous')).toBeNull();
      expect(queryByText('Next')).toBeNull();
    });
  });

  describe('previous button', () => {
    it('disables previous button on the first page', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={1} totalPages={5} />,
      );

      expect(getByTestId('previous-button-disabled').props.children).toBe('true');
    });

    it('enables previous button when currentPage is greater than 1', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={2} totalPages={5} />,
      );

      expect(getByTestId('previous-button-disabled').props.children).toBe('false');
    });

    it('calls onPrevious when previous button is pressed', async () => {
      const onPrevious = jest.fn();

      const { getByLabelText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={3} onPrevious={onPrevious} />,
      );

      fireEvent.press(getByLabelText('Go to previous page'));

      expect(onPrevious).toHaveBeenCalledTimes(1);
    });

    it('does not call onPrevious on the first page', async () => {
      const onPrevious = jest.fn();

      const { getByLabelText } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={1} onPrevious={onPrevious} />,
      );

      fireEvent.press(getByLabelText('Go to previous page'));

      expect(onPrevious).not.toHaveBeenCalled();
    });
  });

  describe('next button', () => {
    it('disables next button on the last page', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={5} totalPages={5} />,
      );

      expect(getByTestId('next-button-disabled').props.children).toBe('true');
    });

    it('enables next button when currentPage is less than totalPages', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} currentPage={3} totalPages={5} />,
      );

      expect(getByTestId('next-button-disabled').props.children).toBe('false');
    });

    it('calls onNext when next button is pressed', async () => {
      const onNext = jest.fn();

      const { getByLabelText } = await render(
        <TransactionPagination
          {...createDefaultProps()}
          currentPage={2}
          totalPages={5}
          onNext={onNext}
        />,
      );

      fireEvent.press(getByLabelText('Go to next page'));

      expect(onNext).toHaveBeenCalledTimes(1);
    });

    it('does not call onNext on the last page', async () => {
      const onNext = jest.fn();

      const { getByLabelText } = await render(
        <TransactionPagination
          {...createDefaultProps()}
          currentPage={5}
          totalPages={5}
          onNext={onNext}
        />,
      );

      fireEvent.press(getByLabelText('Go to next page'));

      expect(onNext).not.toHaveBeenCalled();
    });
  });

  describe('disabled state', () => {
    it('disables both buttons when disabled is true', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} disabled />,
      );

      expect(getByTestId('previous-button-disabled').props.children).toBe('true');

      expect(getByTestId('next-button-disabled').props.children).toBe('true');
    });

    it('keeps both buttons enabled when disabled is false and both pages are available', async () => {
      const { getByTestId } = await render(
        <TransactionPagination {...createDefaultProps()} disabled={false} />,
      );

      expect(getByTestId('previous-button-disabled').props.children).toBe('false');

      expect(getByTestId('next-button-disabled').props.children).toBe('false');
    });

    it('does not call either callback when pagination is disabled', async () => {
      const onPrevious = jest.fn();
      const onNext = jest.fn();

      const { getByLabelText } = await render(
        <TransactionPagination
          {...createDefaultProps()}
          onPrevious={onPrevious}
          onNext={onNext}
          disabled
        />,
      );

      fireEvent.press(getByLabelText('Go to previous page'));
      fireEvent.press(getByLabelText('Go to next page'));

      expect(onPrevious).not.toHaveBeenCalled();
      expect(onNext).not.toHaveBeenCalled();
    });

    it('defaults disabled to false', async () => {
      const { getByTestId } = await render(<TransactionPagination {...createDefaultProps()} />);

      expect(getByTestId('previous-button-disabled').props.children).toBe('false');

      expect(getByTestId('next-button-disabled').props.children).toBe('false');
    });
  });

  describe('accessibility', () => {
    it('provides the previous button accessibility label', async () => {
      const { getByLabelText } = await render(<TransactionPagination {...createDefaultProps()} />);

      expect(getByLabelText('Go to previous page')).toBeTruthy();
    });

    it('provides the next button accessibility label', async () => {
      const { getByLabelText } = await render(<TransactionPagination {...createDefaultProps()} />);

      expect(getByLabelText('Go to next page')).toBeTruthy();
    });

    it('renders the page information as text', async () => {
      const { getByText } = await render(<TransactionPagination {...createDefaultProps()} />);

      expect(getByText('Page 2 of 5')).toBeTruthy();
    });
  });
});
