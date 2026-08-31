import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateProfile, type UpdateProfileRequest } from '../api';
import { PROFILE_QUERY_KEY } from './useProfile';

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: UpdateProfileRequest) => updateProfile(request),

    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(PROFILE_QUERY_KEY, updatedProfile);
    },
  });
};
