import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react-native';
import React from 'react';

import { useAppSelector } from '../../../../store';
import { getProfile } from '../../api';
import { getProfileQueryKey, useProfile } from '../useProfile';

jest.mock('../../api', () => ({
  getProfile: jest.fn(),
}));

jest.mock('../../../../store', () => ({
  useAppSelector: jest.fn(),
}));

const mockedGetProfile = jest.mocked(getProfile);
const mockedUseAppSelector = jest.mocked(useAppSelector);

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity },
    },
  });

const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe('useProfile', () => {
  let currentUserId: number | undefined;

  beforeEach(() => {
    jest.clearAllMocks();
    currentUserId = 1;
    mockedUseAppSelector.mockImplementation((selector) =>
      selector({ auth: { user: currentUserId ? { id: currentUserId } : null } } as never),
    );
  });

  it('retrieves the current account profile and exposes API errors', async () => {
    const error = new Error('Network error');
    mockedGetProfile.mockRejectedValue(error);
    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useProfile(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(error);
    expect(mockedGetProfile).toHaveBeenCalledTimes(1);
  });

  it('uses account-scoped cache entries so a switched account cannot see stale profile data', async () => {
    const firstProfile = { id: 1, name: 'First user' };
    const secondProfile = { id: 2, name: 'Second user' };
    mockedGetProfile.mockImplementation(async () =>
      currentUserId === 1 ? (firstProfile as never) : (secondProfile as never),
    );
    const queryClient = createQueryClient();
    const { result, rerender } = await renderHook(() => useProfile(), {
      wrapper: createWrapper(queryClient),
    });

    await waitFor(() => expect(result.current.data).toEqual(firstProfile));

    currentUserId = 2;
    await rerender({});

    await waitFor(() => expect(result.current.data).toEqual(secondProfile));

    expect(queryClient.getQueryData(getProfileQueryKey(1))).toEqual(firstProfile);
    expect(queryClient.getQueryData(getProfileQueryKey(2))).toEqual(secondProfile);
  });

  it('does not request a profile without an authenticated account', async () => {
    currentUserId = undefined;
    const queryClient = createQueryClient();

    const { result } = await renderHook(() => useProfile(), {
      wrapper: createWrapper(queryClient),
    });

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockedGetProfile).not.toHaveBeenCalled();
  });
});
