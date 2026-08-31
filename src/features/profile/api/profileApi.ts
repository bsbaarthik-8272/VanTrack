import { apiClient } from '../../../shared/api';
import type { UserProfile } from '../types';

export interface UpdateProfileRequest {
  name: string;
  currency: string;
  timezone: string;
  monthlyBudget: number;
  notificationsEnabled: boolean;
}

const PROFILE_ENDPOINT = '/api/v1/auth/profile';

export const getProfile = async (): Promise<UserProfile> => {
  const response = await apiClient.get<UserProfile>(PROFILE_ENDPOINT);

  return response.data;
};

export const updateProfile = async (request: UpdateProfileRequest): Promise<UserProfile> => {
  const response = await apiClient.put<UserProfile>(PROFILE_ENDPOINT, request);

  return response.data;
};
