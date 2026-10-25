import { act, render } from '@testing-library/react-native';

import type { GmailConnectionStatus } from '../../types';

const mockSetQueryData = jest.fn();
const mockQueryClient = { setQueryData: mockSetQueryData };
const mockCompletionQuery = {
  data: null as { result: 'success' | 'cancelled' | 'failed'; reason?: string } | null,
};
const mockConnectionQuery = {
  data: undefined as GmailConnectionStatus | undefined,
};

jest.mock('../../../../shared/components', () => {
  const { Text } = require('react-native');
  return { AppFeedback: ({ title }: { title: string }) => <Text>{title}</Text> };
});

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      spacing: { xs: 4, sm: 8, md: 16, lg: 24 },
    },
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 24 }),
}));

jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => mockQueryClient,
}));

jest.mock('../../hooks', () => ({
  useGmailConnectionQuery: () => mockConnectionQuery,
  useGmailOAuthCompletionQuery: () => mockCompletionQuery,
}));

const { GmailOAuthCompletionFeedback } =
  require('../GmailOAuthCompletionFeedback') as typeof import('../GmailOAuthCompletionFeedback');

describe('GmailOAuthCompletionFeedback', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockConnectionQuery.data = undefined;
    mockCompletionQuery.data = null;
  });

  it('shows a cancellation result above the navigation tree', async () => {
    mockCompletionQuery.data = { result: 'cancelled' };

    const { getByText } = await render(<GmailOAuthCompletionFeedback />);

    expect(getByText('Authorization cancelled')).toBeTruthy();
  });

  it('waits for backend-confirmed status before displaying OAuth success', async () => {
    mockCompletionQuery.data = { result: 'success' };
    const view = await render(<GmailOAuthCompletionFeedback />);

    expect(view.queryByText('Gmail connected')).toBeNull();

    mockConnectionQuery.data = {
      connected: true,
      emailAddress: 'user@gmail.com',
      connectedAt: '2026-10-24T12:00:00Z',
      requiresReauthorization: false,
      lastSuccessfulSyncAt: null,
    };
    await view.rerender(<GmailOAuthCompletionFeedback />);

    expect(view.getByText('Gmail connected')).toBeTruthy();
  });

  it('clears the callback result after the four-second toast duration', async () => {
    jest.useFakeTimers();
    mockCompletionQuery.data = { result: 'failed', reason: 'invalid_state' };
    await render(<GmailOAuthCompletionFeedback />);

    await act(async () => {
      jest.advanceTimersByTime(4000);
    });

    expect(mockSetQueryData).toHaveBeenCalledWith(['gmail', 'oauth-completion'], null);
    jest.useRealTimers();
  });
});
