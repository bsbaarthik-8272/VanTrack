import { act, fireEvent, render, waitFor, within } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { GmailConnectionStatus } from '../../types';

const mockGoBack = jest.fn();
const mockRefetch = jest.fn();
const mockAuthorize = jest.fn();
const mockImport = jest.fn();
const mockDisconnect = jest.fn();
const mockSetQueryData = jest.fn();

const disconnectedStatus: GmailConnectionStatus = {
  connected: false,
  emailAddress: null,
  connectedAt: null,
  requiresReauthorization: false,
  lastSuccessfulSyncAt: null,
};

const connectedStatus: GmailConnectionStatus = {
  connected: true,
  emailAddress: 'user@gmail.com',
  connectedAt: '2026-10-20T10:30:00',
  requiresReauthorization: false,
  lastSuccessfulSyncAt: null,
};

const connectionQuery = {
  data: disconnectedStatus as GmailConnectionStatus | undefined,
  isLoading: false,
  isError: false,
  isRefetching: false,
  error: null as Error | null,
  refetch: mockRefetch,
};

const authorizationMutation = { isPending: false, mutateAsync: mockAuthorize };
const importMutation = { isPending: false, mutateAsync: mockImport };
const disconnectMutation = { isPending: false, mutateAsync: mockDisconnect };
jest.mock('../../../../shared/components', () => {
  const React = require('react');
  const { Pressable, Text, View } = require('react-native');

  return {
    AppButton: ({
      accessibilityLabel,
      children,
      disabled = false,
      loading = false,
      onPress,
    }: {
      accessibilityLabel?: string;
      children: ReactNode;
      disabled?: boolean;
      loading?: boolean;
      onPress?: () => void;
    }) => (
      <View
        accessibilityLabel={accessibilityLabel ?? children}
        accessibilityRole="button"
        accessibilityState={{ busy: loading, disabled: disabled || loading }}
        onPress={disabled || loading ? undefined : onPress}
      >
        <Text>{children}</Text>
      </View>
    ),
    AppErrorState: ({
      error,
      onRetry,
      title,
    }: {
      error: { message: string };
      onRetry?: () => void;
      title?: string;
    }) => (
      <View>
        <Text>{title ?? 'Something went wrong'}</Text>
        <Text>{error.message}</Text>
        {onRetry ? (
          <Pressable accessibilityLabel="Retry" accessibilityRole="button" onPress={onRetry}>
            <Text>Retry</Text>
          </Pressable>
        ) : null}
      </View>
    ),
    AppFeedback: ({ message, title }: { message: string; title: string }) => (
      <View>
        <Text>{title}</Text>
        <Text>{message}</Text>
      </View>
    ),
    AppLoader: ({ message }: { message: string }) => <Text>{message}</Text>,
    AppModal: ({
      children,
      title,
      visible,
    }: {
      children: ReactNode;
      title: string;
      visible: boolean;
    }) =>
      visible ? (
        <View testID="disconnect-modal">
          <Text>{title}</Text>
          {children}
        </View>
      ) : null,
    AppScreen: ({ children, overlay }: { children: ReactNode; overlay?: ReactNode }) => (
      <View>
        {children}
        {overlay}
      </View>
    ),
    AppText: ({ children }: { children: ReactNode }) => <Text>{children}</Text>,
  };
});

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: { backgroundSubtle: '#fff', text: { secondary: '#64748B' } },
      dimensions: { tabBarHeight: 64 },
      radius: { lg: 16 },
      spacing: { lg: 24, md: 16, sectionGap: 20, sm: 8, xxl: 32 },
    },
  }),
}));

jest.mock('../../components', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');

  return {
    GmailBenefitsCard: () => <Text>Benefits</Text>,
    GmailConnectionHeader: ({ onBackPress }: { onBackPress: () => void }) => (
      <Pressable accessibilityLabel="Back" accessibilityRole="button" onPress={onBackPress}>
        <Text>Header</Text>
      </Pressable>
    ),
    GmailConnectionStatusCard: ({
      latestImport,
      status,
    }: {
      latestImport: { transactionsCreated: number } | null;
      status: { connected: boolean };
    }) => (
      <Text>{`status:${status.connected ? 'connected' : 'disconnected'} import:${latestImport?.transactionsCreated ?? 'none'}`}</Text>
    ),
    GmailFaqCard: () => <Text>FAQ</Text>,
    GmailHeroCard: ({
      isConnected,
      requiresReauthorization,
    }: {
      isConnected: boolean;
      requiresReauthorization: boolean;
    }) => (
      <Text>{`hero:${requiresReauthorization ? 'reauthorize' : isConnected ? 'connected' : 'disconnected'}`}</Text>
    ),
    GmailPrivacyCard: () => <Text>Privacy</Text>,
  };
});

jest.mock('../../hooks', () => ({
  useGmailAuthorizationMutation: () => authorizationMutation,
  useGmailConnectionQuery: () => connectionQuery,
  useGmailDisconnectMutation: () => disconnectMutation,
  useGmailImportMutation: () => importMutation,
}));

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ setQueryData: mockSetQueryData }),
}));

const { GmailConnectionScreen } =
  require('../GmailConnectionScreen') as typeof import('../GmailConnectionScreen');

describe('GmailConnectionScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    connectionQuery.data = disconnectedStatus;
    connectionQuery.isLoading = false;
    connectionQuery.isError = false;
    connectionQuery.isRefetching = false;
    connectionQuery.error = null;
    connectionQuery.refetch = mockRefetch;
    mockRefetch.mockResolvedValue(undefined);
    authorizationMutation.isPending = false;
    authorizationMutation.mutateAsync = mockAuthorize;
    importMutation.isPending = false;
    importMutation.mutateAsync = mockImport;
    disconnectMutation.isPending = false;
    disconnectMutation.mutateAsync = mockDisconnect;
    mockAuthorize.mockResolvedValue(undefined);
    mockImport.mockResolvedValue({
      emailsScanned: 1,
      newMessagesImported: 1,
      duplicateMessagesSkipped: 0,
      messagesProcessed: 1,
      transactionsCreated: 1,
      nonTransactionMessages: 0,
      duplicateTransactions: 0,
      processingFailures: 0,
      syncRangeStart: null,
      syncRangeEnd: null,
      lastSuccessfulSyncAt: null,
    });
    mockDisconnect.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows loading and unavailable states without fabricating connection data', async () => {
    connectionQuery.data = undefined;
    connectionQuery.isLoading = true;
    const { getByLabelText, getByText, rerender } = await render(<GmailConnectionScreen />);

    expect(getByText('Checking Gmail status...')).toBeTruthy();

    connectionQuery.isLoading = false;
    connectionQuery.isError = true;
    connectionQuery.error = new Error('Offline');
    await rerender(<GmailConnectionScreen />);

    expect(getByText('Unable to check Gmail status')).toBeTruthy();
    expect(getByText('Gmail status could not refresh')).toBeTruthy();
    expect(getByText('Check your connection and try again.')).toBeTruthy();
    await fireEvent.press(getByLabelText('Retry'));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('renders the backend-confirmed disconnected state and goes back accessibly', async () => {
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    expect(getByText('hero:disconnected')).toBeTruthy();
    expect(getByText('status:disconnected import:none')).toBeTruthy();
    await fireEvent.press(getByLabelText('Back'));
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('starts one authorization request for repeated immediate Connect taps', async () => {
    let resolveAuthorization: (() => void) | undefined;
    mockAuthorize.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveAuthorization = resolve;
        }),
    );
    const { getByLabelText } = await render(<GmailConnectionScreen />);
    const connectButton = getByLabelText('Continue with Google');

    await act(async () => {
      (connectButton.props.onPress as () => Promise<void>)().catch(() => undefined);
      (connectButton.props.onPress as () => Promise<void>)().catch(() => undefined);
    });

    expect(mockAuthorize).toHaveBeenCalledTimes(1);
    expect(mockSetQueryData).toHaveBeenCalledWith(['gmail', 'oauth-completion'], null);

    await act(async () => {
      resolveAuthorization?.();
      await Promise.resolve();
    });
  });

  it('renders backend-confirmed connected state and an import action', async () => {
    connectionQuery.data = connectedStatus;
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    expect(getByText('hero:connected')).toBeTruthy();
    expect(getByLabelText('Import Gmail this month')).toBeTruthy();
    expect(
      getByText(
        'Imports eligible emails from the beginning of this calendar month up to when you start the import.',
      ),
    ).toBeTruthy();
  });

  it('shows the regular import action after the backend confirms a successful sync', async () => {
    connectionQuery.data = {
      ...connectedStatus,
      lastSuccessfulSyncAt: '2026-10-21T08:55:10.125Z',
    };
    const { getByLabelText, queryByText } = await render(<GmailConnectionScreen />);

    expect(getByLabelText('Import Gmail emails')).toBeTruthy();
    expect(
      queryByText(
        'Imports eligible emails from the beginning of this calendar month up to when you start the import.',
      ),
    ).toBeNull();
  });

  it('shows the long-running import loader and prevents a second tap while importing', async () => {
    connectionQuery.data = connectedStatus;
    importMutation.isPending = true;
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    expect(getByText('Importing Gmail emails. This may take a few minutes.')).toBeTruthy();
    expect(getByLabelText('Import Gmail this month').props.accessibilityState).toMatchObject({
      busy: true,
      disabled: true,
    });
  });

  it('blocks import and offers reconnect when the backend requires reauthorization', async () => {
    connectionQuery.data = { ...connectedStatus, requiresReauthorization: true };
    const { getByLabelText, getByText, queryByLabelText } = await render(<GmailConnectionScreen />);

    expect(getByText('hero:reauthorize')).toBeTruthy();
    expect(getByLabelText('Reconnect Gmail')).toBeTruthy();
    expect(queryByLabelText('Import Gmail this month')).toBeNull();
  });

  it('shows the actual import result and prevents duplicate immediate import requests', async () => {
    connectionQuery.data = connectedStatus;
    let resolveImport: ((value: Awaited<ReturnType<typeof mockImport>>) => void) | undefined;
    mockImport.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveImport = resolve;
        }),
    );
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);
    const importButton = getByLabelText('Import Gmail this month');

    await act(async () => {
      (importButton.props.onPress as () => Promise<void>)().catch(() => undefined);
      (importButton.props.onPress as () => Promise<void>)().catch(() => undefined);
    });
    expect(mockImport).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveImport?.({
        emailsScanned: 0,
        newMessagesImported: 0,
        duplicateMessagesSkipped: 0,
        messagesProcessed: 0,
        transactionsCreated: 0,
        nonTransactionMessages: 0,
        duplicateTransactions: 0,
        processingFailures: 0,
        syncRangeStart: null,
        syncRangeEnd: null,
        lastSuccessfulSyncAt: null,
      });
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(getByText('Import complete')).toBeTruthy();
      expect(getByText('Scanned 0 emails. Created 0 transactions.')).toBeTruthy();
    });
  });

  it('shows an error and does not fabricate an import result when import fails', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue(new Error('Offline'));
    const { getByLabelText, getByText, queryByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(mockImport).toHaveBeenCalledTimes(1);
    expect(getByText('Something went wrong. Please try again.')).toBeTruthy();
    expect(queryByText('Import complete')).toBeNull();
  });

  it('shows a warning instead of a full-success claim for a partial import', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockResolvedValue({
      emailsScanned: 10,
      newMessagesImported: 5,
      duplicateMessagesSkipped: 2,
      messagesProcessed: 5,
      transactionsCreated: 3,
      nonTransactionMessages: 0,
      duplicateTransactions: 0,
      processingFailures: 2,
      syncRangeStart: null,
      syncRangeEnd: null,
      lastSuccessfulSyncAt: null,
    });
    const { getByLabelText, getByText, queryByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(getByText('Import finished with warnings')).toBeTruthy();
    expect(
      getByText(
        'Scanned 10 emails. Created 3 transactions. Some emails could not be processed. Please try again.',
      ),
    ).toBeTruthy();
    expect(queryByText('Import complete')).toBeNull();
  });

  it('refreshes Gmail status and requests reconnection when import reports expired authorization', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'API',
      code: 'GMAIL_REAUTHORIZATION_REQUIRED',
      message: 'Reconnect Gmail.',
    });
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(mockRefetch).toHaveBeenCalledTimes(1);
    expect(getByText('Reconnect Gmail')).toBeTruthy();
  });

  it('refreshes status without claiming import success when import confirmation times out', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'TIMEOUT',
      code: 'TIMEOUT',
      message: 'Request timed out.',
    });
    const { getByLabelText, getByText, queryByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(mockRefetch).toHaveBeenCalledTimes(1);
    expect(getByText('Import status unknown')).toBeTruthy();
    expect(
      getByText(
        'Unable to confirm whether the import finished. Check the latest status before trying again.',
      ),
    ).toBeTruthy();
    expect(queryByText('Import complete')).toBeNull();
  });

  it('maps a temporary Gmail provider failure to a safe retryable message', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'API',
      code: 'GMAIL_OAUTH_PROVIDER_FAILURE',
      message: 'Provider diagnostic must not be displayed.',
    });
    const { getByLabelText, getByText, queryByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(getByText('Gmail service unavailable')).toBeTruthy();
    expect(
      getByText('Gmail is temporarily unavailable. Please try importing again shortly.'),
    ).toBeTruthy();
    expect(queryByText('Provider diagnostic must not be displayed.')).toBeNull();
  });

  it('uses the server rate-limit message and disables another import for Retry-After', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'API',
      code: 'GMAIL_RATE_LIMITED',
      message: 'Gmail is temporarily rate limited. Please retry later.',
      details: { retryAfterSeconds: 60 },
    });
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(getByText('Gmail import delayed')).toBeTruthy();
    expect(getByText('Gmail is temporarily rate limited. Please retry later.')).toBeTruthy();
    expect(getByLabelText('Import Gmail this month').props.accessibilityState).toMatchObject({
      disabled: true,
    });
    expect(mockImport).toHaveBeenCalledTimes(1);
  });

  it('reenables import when the backend Retry-After duration has elapsed', async () => {
    jest.useFakeTimers();
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'API',
      code: 'GMAIL_RATE_LIMITED',
      message: 'Gmail is temporarily rate limited. Please retry later.',
      details: { retryAfterSeconds: 1 },
    });
    const { getByLabelText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });
    expect(getByLabelText('Import Gmail this month').props.accessibilityState).toMatchObject({
      disabled: true,
    });

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    expect(getByLabelText('Import Gmail this month').props.accessibilityState).toMatchObject({
      disabled: false,
    });
  });

  it('briefly prevents a repeat request when another Gmail import is already running', async () => {
    connectionQuery.data = connectedStatus;
    mockImport.mockRejectedValue({
      type: 'CONFLICT',
      code: 'GMAIL_IMPORT_IN_PROGRESS',
      message: 'A Gmail import is already in progress.',
    });
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    await act(async () => {
      await (getByLabelText('Import Gmail this month').props.onPress as () => Promise<void>)();
    });

    expect(getByText('Import already running')).toBeTruthy();
    expect(getByLabelText('Import Gmail this month').props.accessibilityState).toMatchObject({
      disabled: true,
    });
  });

  it('confirms and completes a disconnect without touching authentication', async () => {
    connectionQuery.data = connectedStatus;
    const { getByLabelText, getByText } = await render(<GmailConnectionScreen />);

    await fireEvent.press(getByLabelText('Disconnect Gmail from VanTrack'));
    expect(getByText('Disconnect Gmail?')).toBeTruthy();

    await act(async () => {
      await fireEvent.press(getByLabelText('Disconnect'));
    });
    expect(mockDisconnect).toHaveBeenCalledTimes(1);
  });

  it('keeps the connection truthful and the dialog open when disconnect fails', async () => {
    connectionQuery.data = connectedStatus;
    mockDisconnect.mockRejectedValue(new Error('Offline'));
    const { getByLabelText, getByText, getByTestId, getAllByText } = await render(
      <GmailConnectionScreen />,
    );

    await fireEvent.press(getByLabelText('Disconnect Gmail from VanTrack'));
    await act(async () => {
      await (getByLabelText('Disconnect').props.onPress as () => Promise<void>)();
    });

    expect(mockDisconnect).toHaveBeenCalledTimes(1);
    expect(getByText('Disconnect Gmail?')).toBeTruthy();
    expect(getByText('Something went wrong. Please try again.')).toBeTruthy();
    expect(within(getByTestId('disconnect-modal')).getByText('Disconnect failed')).toBeTruthy();
    expect(getAllByText('Disconnect failed')).toHaveLength(1);
  });
});
