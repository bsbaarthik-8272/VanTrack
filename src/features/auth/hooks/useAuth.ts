import { useCallback } from 'react';

import { useAppDispatch } from '../../../store';
import { getProfile } from '../../profile/api';
import { login as loginApi, register as registerApi } from '../api/authApi';
import { authStorage } from '../storage/authStorage';
import { setAuthenticated } from '../store';
import type { LoginRequest, RegisterRequest, RegisterResponse } from '../types';

const LOGIN_SUCCESS_DISPLAY_DURATION = 4000;

type LoginOptions = {
  onSuccess?: () => void;
};

const wait = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });

export const useAuth = () => {
  const dispatch = useAppDispatch();

  const login = useCallback(
    async (request: LoginRequest, options?: LoginOptions): Promise<void> => {
      const loginResponse = await loginApi(request);

      authStorage.saveSession(loginResponse);

      const userProfile = await getProfile();

      /*
       * Notify the Login screen that authentication succeeded
       * before changing the authenticated Redux state.
       *
       * This allows the success AppFeedback popup to be rendered
       * on the Login screen before navigation changes.
       */
      options?.onSuccess?.();

      /*
       * Keep the success feedback visible for 4 seconds before
       * completing the existing authentication flow.
       */
      await wait(LOGIN_SUCCESS_DISPLAY_DURATION);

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
