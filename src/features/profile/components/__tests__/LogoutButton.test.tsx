import { act, render } from '@testing-library/react-native';

import { logout } from '../../../auth/services';
import { LogoutButton } from '../LogoutButton';

jest.mock('../../../auth/services', () => ({
  logout: jest.fn(),
}));

jest.mock('../../../../shared/components', () => {
  const { Text } = require('react-native');

  return {
    AppButton: ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => (
      <Text accessibilityRole="button" accessibilityLabel="Log out" onPress={onPress}>
        {children}
      </Text>
    ),
    AppText: ({ children, ...props }: { children: React.ReactNode }) => (
      <Text {...props}>{children}</Text>
    ),
  };
});

jest.mock('../../../../shared/errors/errorHandler', () => ({
  handleAppError: () => ({ userFacing: { message: 'Unable to log out' } }),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({ theme: { colors: { status: { error: '#DC2626' } } } }),
}));

const mockedLogout = jest.mocked(logout);

describe('LogoutButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('prevents duplicate logout requests while one is pending', async () => {
    mockedLogout.mockResolvedValue(undefined);
    const { getByRole } = await render(<LogoutButton />);
    const button = getByRole('button', { name: 'Log out' });

    await act(async () => {
      button.props.onPress();
      button.props.onPress();
      await Promise.resolve();
    });
    expect(mockedLogout).toHaveBeenCalledTimes(1);
  });

  it('shows established error feedback when logout fails', async () => {
    mockedLogout.mockRejectedValue(new Error('Logout failed'));
    const { getByRole, getByText } = await render(<LogoutButton />);
    const button = getByRole('button', { name: 'Log out' });

    await act(async () => {
      button.props.onPress();
      await Promise.resolve();
    });

    expect(getByText('Unable to log out')).toBeTruthy();
  });
});
