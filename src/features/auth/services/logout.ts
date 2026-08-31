import { logout as logoutApi } from '../api';
import { authStorage } from '../storage/authStorage';
import { clearAuthenticationSession } from './authSessionManager';

export const logout = async (): Promise<void> => {
  const session = authStorage.getSession();

  try {
    if (session?.refreshToken) {
      await logoutApi({
        refreshToken: session.refreshToken,
      });
    }
  } finally {
    clearAuthenticationSession();
  }
};
