import { fireEvent, render } from '@testing-library/react-native';

import { ReportQueryState } from '../ReportQueryState';

jest.mock('../../../../shared/components', () => ({
  AppLoader: ({ message, testID }: { message: string; testID?: string }) => {
    const { Text, View } = require('react-native');

    return (
      <View testID={testID}>
        <Text>{message}</Text>
      </View>
    );
  },

  AppErrorState: ({
    error,
    title,
    retryLabel,
    onRetry,
  }: {
    error: { message: string };
    title: string;
    retryLabel: string;
    onRetry?: () => void;
  }) => {
    const { Pressable, Text, View } = require('react-native');

    return (
      <View>
        <Text>{title}</Text>
        <Text>{error.message}</Text>
        {onRetry ? (
          <Pressable accessibilityRole="button" onPress={onRetry}>
            <Text>{retryLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    );
  },

  AppFeedback: ({
    title,
    message,
    testID,
  }: {
    title?: string;
    message: string;
    testID?: string;
  }) => {
    const { Text, View } = require('react-native');

    return (
      <View testID={testID}>
        {title ? <Text>{title}</Text> : null}
        <Text>{message}</Text>
      </View>
    );
  },
}));

const defaultProps = {
  isLoading: false,
  isError: false,
  hasData: false,
  error: null,
  loadingMessage: 'Loading financial summary...',
  errorTitle: 'Unable to load financial summary',
  retryLabel: 'Retry summary',
  loadingTestID: 'reports-summary-loading',
  errorTestID: 'reports-summary-error',
  refreshErrorTestID: 'reports-summary-refresh-error',
  onRetry: jest.fn(),
};

describe('ReportQueryState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the loading state when data is unavailable', async () => {
    const { getByTestId, getByText, queryByTestId } = await render(
      <ReportQueryState {...defaultProps} isLoading />,
    );

    expect(getByTestId('reports-summary-loading')).toBeTruthy();
    expect(getByText('Loading financial summary...')).toBeTruthy();
    expect(queryByTestId('reports-summary-error')).toBeNull();
  });

  it('renders the initial error and invokes retry', async () => {
    const onRetry = jest.fn();

    const { getByText, getByTestId } = await render(
      <ReportQueryState
        {...defaultProps}
        isError
        error={{ message: 'Unable to connect.' }}
        onRetry={onRetry}
      />,
    );

    expect(getByTestId('reports-summary-error')).toBeTruthy();
    expect(getByText('Unable to load financial summary')).toBeTruthy();
    expect(getByText('Unable to connect.')).toBeTruthy();

    fireEvent.press(getByText('Retry summary'));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders refresh feedback when an error occurs with existing data', async () => {
    const { getByTestId, getByText, queryByTestId } = await render(
      <ReportQueryState {...defaultProps} isError hasData error={{ message: 'Refresh failed.' }} />,
    );

    expect(getByTestId('reports-summary-refresh-error')).toBeTruthy();

    expect(getByText('Unable to load financial summary refresh failed')).toBeTruthy();
    expect(getByText('Refresh failed.')).toBeTruthy();

    expect(queryByTestId('reports-summary-error')).toBeNull();
  });

  it('does not show loading while existing data is available', async () => {
    const { queryByTestId } = await render(
      <ReportQueryState {...defaultProps} isLoading hasData />,
    );

    expect(queryByTestId('reports-summary-loading')).toBeNull();
  });

  it('supports independent test IDs and messages for the breakdown query', async () => {
    const { getByTestId, getByText } = await render(
      <ReportQueryState
        {...defaultProps}
        loadingMessage="Loading monthly breakdown..."
        loadingTestID="reports-breakdown-loading"
        errorTestID="reports-breakdown-error"
        refreshErrorTestID="reports-breakdown-refresh-error"
        isLoading
      />,
    );

    expect(getByTestId('reports-breakdown-loading')).toBeTruthy();
    expect(getByText('Loading monthly breakdown...')).toBeTruthy();
  });

  it('does not render an error state without an error object', async () => {
    const { queryByTestId } = await render(
      <ReportQueryState {...defaultProps} isError error={null} />,
    );

    expect(queryByTestId('reports-summary-error')).toBeNull();
    expect(queryByTestId('reports-summary-refresh-error')).toBeNull();
  });
});
