import { act, render } from '@testing-library/react-native';
import React from 'react';

import RootNavigator from '../RootNavigator';

const mockNavigate = jest.fn();
let mockCompletion: { result: 'cancelled' } | null = null;
let mockAuthStatus = 'AUTHENTICATED';

jest.mock('@react-navigation/native', () => {
  const MockReact = require('react');
  const { View } = require('react-native');
  return {
    createNavigationContainerRef: () => ({
      isReady: () => true,
      navigate: (...args: unknown[]) => mockNavigate(...args),
    }),
    NavigationContainer: ({
      children,
      onReady,
    }: {
      children: React.ReactNode;
      onReady: () => void;
    }) => {
      MockReact.useEffect(() => onReady(), [onReady]);
      return <View>{children}</View>;
    },
  };
});

jest.mock('../../../features/auth/screens', () => ({ SplashScreen: () => null }));
jest.mock('../../../features/auth/services', () => ({ restoreAuthenticationSession: jest.fn() }));
jest.mock('../../../features/gmail', () => ({
  GmailOAuthCompletionFeedback: () => null,
  useGmailOAuthCompletionListener: jest.fn(),
  useGmailOAuthCompletionQuery: () => ({ data: mockCompletion }),
}));
jest.mock('../../../store/hooks', () => ({ useAppSelector: () => mockAuthStatus }));
jest.mock('../AuthNavigator', () => () => null);
jest.mock('../MainNavigator', () => () => null);

describe('Gmail completion navigation', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockNavigate.mockClear();
    mockCompletion = null;
    mockAuthStatus = 'AUTHENTICATED';
  });

  afterEach(() => jest.useRealTimers());

  it('opens Gmail Connection after a cold-start completion and startup', async () => {
    mockCompletion = { result: 'cancelled' };
    await render(<RootNavigator />);
    expect(mockNavigate).not.toHaveBeenCalled();

    await act(async () => jest.advanceTimersByTime(5000));
    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
      screen: 'Profile',
      params: { screen: 'GmailConnection', initial: false },
    });
  });

  it('does not navigate without an authenticated session', async () => {
    mockCompletion = { result: 'cancelled' };
    mockAuthStatus = 'UNAUTHENTICATED';
    await render(<RootNavigator />);
    await act(async () => jest.advanceTimersByTime(5000));
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
