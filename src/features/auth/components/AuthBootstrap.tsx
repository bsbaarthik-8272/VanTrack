import { useEffect } from 'react';

import { restoreAuthenticationSession } from '../services';

export const AuthBootstrap = (): null => {
  useEffect(() => {
    void restoreAuthenticationSession();
  }, []);

  return null;
};
