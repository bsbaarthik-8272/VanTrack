import { useQuery } from '@tanstack/react-query';

import { getProfile } from '../api';
import type { UserProfile } from '../types';

export const PROFILE_QUERY_KEY = ['profile'] as const;

export const useProfile = () => {
  return useQuery<UserProfile>({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: getProfile,
  });
};
