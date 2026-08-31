import { createMMKV } from 'react-native-mmkv';

import type { LoginResponse, RefreshTokenResponse } from '../types';

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

const AUTH_STORAGE_ID = 'vantrack-auth';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const TOKEN_TYPE_KEY = 'tokenType';

const authStorageInstance = createMMKV({
  id: AUTH_STORAGE_ID,
});

const isAuthSession = (value: {
  accessToken: string | undefined;
  refreshToken: string | undefined;
  tokenType: string | undefined;
}): value is AuthSession => {
  return (
    typeof value.accessToken === 'string' &&
    value.accessToken.length > 0 &&
    typeof value.refreshToken === 'string' &&
    value.refreshToken.length > 0 &&
    typeof value.tokenType === 'string' &&
    value.tokenType.length > 0
  );
};

const saveSession = (session: LoginResponse | RefreshTokenResponse): void => {
  authStorageInstance.set(ACCESS_TOKEN_KEY, session.accessToken);
  authStorageInstance.set(REFRESH_TOKEN_KEY, session.refreshToken);
  authStorageInstance.set(TOKEN_TYPE_KEY, session.tokenType);
};

const getSession = (): AuthSession | null => {
  const session = {
    accessToken: authStorageInstance.getString(ACCESS_TOKEN_KEY),
    refreshToken: authStorageInstance.getString(REFRESH_TOKEN_KEY),
    tokenType: authStorageInstance.getString(TOKEN_TYPE_KEY),
  };

  if (!isAuthSession(session)) {
    return null;
  }

  return session;
};

const clearSession = (): void => {
  authStorageInstance.remove(ACCESS_TOKEN_KEY);
  authStorageInstance.remove(REFRESH_TOKEN_KEY);
  authStorageInstance.remove(TOKEN_TYPE_KEY);
};

export const authStorage = {
  saveSession,
  getSession,
  clearSession,
};
