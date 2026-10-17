import { useRef, useState } from 'react';

import { AppButton, AppText } from '../../../shared/components';
import { handleAppError } from '../../../shared/errors/errorHandler';
import { useTheme } from '../../../shared/theme';
import { logout } from '../../auth/services';

export const LogoutButton = () => {
  const { theme } = useTheme();
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const logoutInFlight = useRef(false);

  const handleLogout = async () => {
    if (logoutInFlight.current) {
      return;
    }

    logoutInFlight.current = true;
    setIsPending(true);
    setErrorMessage(null);

    try {
      await logout();
    } catch (error) {
      setErrorMessage(handleAppError(error).userFacing.message);
    } finally {
      logoutInFlight.current = false;
      setIsPending(false);
    }
  };

  return (
    <>
      <AppButton
        accessibilityLabel="Log out"
        loading={isPending}
        onPress={() => {
          void handleLogout();
        }}
        variant="danger"
      >
        Logout
      </AppButton>
      {errorMessage ? (
        <AppText accessibilityRole="alert" style={{ color: theme.colors.status.error }}>
          {errorMessage}
        </AppText>
      ) : null}
    </>
  );
};
