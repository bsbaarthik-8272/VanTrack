import { apiClient } from '../../../shared/api';
import type {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types';

const AUTH_BASE_PATH = '/api/v1/auth';

export const register = async (request: RegisterRequest): Promise<RegisterResponse> => {
  const response = await apiClient.post<RegisterResponse>(`${AUTH_BASE_PATH}/register`, request);

  return response.data;
};

export const login = async (request: LoginRequest): Promise<LoginResponse> => {
  const response = await apiClient.post<LoginResponse>(`${AUTH_BASE_PATH}/login`, request);

  return response.data;
};

export const refreshToken = async (request: RefreshTokenRequest): Promise<RefreshTokenResponse> => {
  const response = await apiClient.post<RefreshTokenResponse>(`${AUTH_BASE_PATH}/refresh`, request);

  return response.data;
};

export const logout = async (request: RefreshTokenRequest): Promise<void> => {
  await apiClient.post(`${AUTH_BASE_PATH}/logout`, request);
};

export interface UpdateProfileRequest {
  name: string;
  currency: string;
  timezone: string;
  monthlyBudget: number;
  notificationsEnabled: boolean;
}
