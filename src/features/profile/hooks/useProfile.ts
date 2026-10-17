import { useQuery } from '@tanstack/react-query';

import { useAppSelector } from '../../../store';
import { getProfile } from '../api';
import type { UserProfile } from '../types';

export const PROFILE_QUERY_KEY = ['profile'] as const;

export const getProfileQueryKey = (userId: number) => [...PROFILE_QUERY_KEY, userId] as const;

export const useProfile = () => {
  const userId = useAppSelector((state) => state.auth.user?.id);

  return useQuery<UserProfile>({
    queryKey: getProfileQueryKey(userId ?? -1),
    queryFn: getProfile,
    enabled: userId !== undefined,
  });
};
