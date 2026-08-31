import { queryClient } from '../../../app/queryClient';
import { store } from '../../../store';
import { authStorage } from '../storage/authStorage';
import { setUnauthenticated } from '../store';

export const clearAuthenticationSession = (): void => {
  authStorage.clearSession();

  store.dispatch(setUnauthenticated());

  queryClient.clear();
};
