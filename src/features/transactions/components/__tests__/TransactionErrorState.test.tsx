import { fireEvent, render, screen } from '@testing-library/react-native';

import type { UserFacingError } from '../../../../shared/errors';
import { TransactionErrorState } from '../TransactionErrorState';

jest.mock('../../../../shared/components/feedback', () => {
  const { Pressable, Text, View } = require('react-native');

  return {
    AppErrorState: ({
      error,
      title,
      onRetry,
      retryLabel,
      style,
    }: {
      error: UserFacingError;
      title: string;
      onRetry: () => void;
      retryLabel: string;
      style?: unknown;
    }) => (
      <View testID="app-error-state" style={style}>
        <Text>{title}</Text>

        <Text testID="error-message">{JSON.stringify(error)}</Text>

        <Pressable testID="retry-button" onPress={onRetry}>
          <Text>{retryLabel}</Text>
        </Pressable>
      </View>
    ),
  };
});

const createError = (overrides: Partial<UserFacingError> = {}): UserFacingError =>
  ({
    code: 'UNKNOWN_ERROR',
    message: 'Something went wrong',
    ...overrides,
  }) as UserFacingError;

describe('TransactionErrorState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the AppErrorState', async () => {
    const error = createError();
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    expect(screen.getByTestId('app-error-state')).toBeTruthy();
  });

  it('passes the provided error to AppErrorState', async () => {
    const error = createError({
      message: 'Failed to load transactions',
    });

    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    const errorMessage = screen.getByTestId('error-message');

    expect(JSON.parse(errorMessage.props.children)).toEqual(error);
  });

  it('uses the expected error title', async () => {
    const error = createError();
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    expect(screen.getByText('Unable to load transactions')).toBeTruthy();
  });

  it('passes the retry callback to AppErrorState', async () => {
    const error = createError();
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    const retryButton = screen.getByTestId('retry-button');

    expect(retryButton).toBeTruthy();
  });

  it('uses "Try Again" as the retry label', async () => {
    const error = createError();
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    expect(screen.getByText('Try Again')).toBeTruthy();
  });

  it('calls onRetry when Try Again is pressed', async () => {
    const error = createError();
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    const retryButton = screen.getByTestId('retry-button');

    fireEvent.press(retryButton);

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('passes the style to AppErrorState when provided', async () => {
    const error = createError();
    const onRetry = jest.fn();

    const style = {
      marginTop: 16,
    };

    await render(<TransactionErrorState error={error} onRetry={onRetry} style={style} />);

    const errorState = screen.getByTestId('app-error-state');

    expect(errorState.props.style).toEqual(style);
  });

  it('does not modify the provided error object', async () => {
    const error = createError({
      message: 'Original error',
    });

    const originalError = { ...error };
    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    expect(error).toEqual(originalError);
  });

  it('passes all expected props to AppErrorState together', async () => {
    const error = createError({
      message: 'Unable to fetch transactions',
    });

    const onRetry = jest.fn();

    await render(<TransactionErrorState error={error} onRetry={onRetry} />);

    expect(screen.getByText('Unable to load transactions')).toBeTruthy();

    expect(screen.getByText('Try Again')).toBeTruthy();

    const errorMessage = screen.getByTestId('error-message');

    expect(JSON.parse(errorMessage.props.children)).toEqual(error);
  });
});
