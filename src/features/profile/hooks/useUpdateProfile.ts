import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAppSelector } from '../../../store';
import { updateProfile, type UpdateProfileRequest } from '../api';
import { getProfileQueryKey } from './useProfile';

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const userId = useAppSelector((state) => state.auth.user?.id);

  return useMutation({
    mutationFn: (request: UpdateProfileRequest) => updateProfile(request),

    onSuccess: (updatedProfile) => {
      if (userId !== undefined) {
        queryClient.setQueryData(getProfileQueryKey(userId), updatedProfile);
      }
    },
  });
};
