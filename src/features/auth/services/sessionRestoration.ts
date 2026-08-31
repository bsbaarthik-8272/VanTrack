import { store } from '../../../store/store';
import { getProfile } from '../../profile/api';
import { authStorage } from '../storage/authStorage';
import { setAuthenticated, setInitializing } from '../store';
import { clearAuthenticationSession } from './authSessionManager';

export const restoreAuthenticationSession = async (): Promise<void> => {
  store.dispatch(setInitializing());

  const session = authStorage.getSession();

  if (!session) {
    clearAuthenticationSession();

    return;
  }

  try {
    const user = await getProfile();

    store.dispatch(
      setAuthenticated({
        user,
        accessToken: session.accessToken,
      }),
    );
  } catch {
    clearAuthenticationSession();
  }
};
