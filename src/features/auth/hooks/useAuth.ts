import { useCallback } from 'react';

import { useAppDispatch } from '../../../store';
import { getProfile } from '../../profile/api';
import { login as loginApi, register as registerApi } from '../api/authApi';
import { authStorage } from '../storage/authStorage';
import { setAuthenticated } from '../store';
import type { LoginRequest, RegisterRequest, RegisterResponse } from '../types';

export const useAuth = () => {
  const dispatch = useAppDispatch();

  const login = useCallback(
    async (request: LoginRequest): Promise<void> => {
      const loginResponse = await loginApi(request);

      authStorage.saveSession(loginResponse);

      const userProfile = await getProfile();

      dispatch(
        setAuthenticated({
          user: userProfile,
          accessToken: loginResponse.accessToken,
        }),
      );
    },
    [dispatch],
  );

  const register = useCallback(async (request: RegisterRequest): Promise<RegisterResponse> => {
    return registerApi(request);
  }, []);

  return {
    login,
    register,
  };
};
