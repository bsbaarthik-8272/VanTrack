import { logout as logoutApi } from '../../api';
import { authStorage } from '../../storage/authStorage';
import { clearAuthenticationSession } from '../authSessionManager';
import { logout } from '../logout';

jest.mock('../../api', () => ({
  logout: jest.fn(),
}));

jest.mock('../../storage/authStorage', () => ({
  authStorage: {
    getSession: jest.fn(),
  },
}));

jest.mock('../authSessionManager', () => ({
  clearAuthenticationSession: jest.fn(),
}));

const mockedLogoutApi = jest.mocked(logoutApi);
const mockedAuthStorage = jest.mocked(authStorage);
const mockedClearAuthenticationSession = jest.mocked(clearAuthenticationSession);

describe('logout', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('revokes the refresh token and clears the local authenticated session', async () => {
    mockedAuthStorage.getSession.mockReturnValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
    });

    await expect(logout()).resolves.toBeUndefined();

    expect(mockedLogoutApi).toHaveBeenCalledWith({ refreshToken: 'refresh-token' });
    expect(mockedClearAuthenticationSession).toHaveBeenCalledTimes(1);
  });

  it('clears local session and cache even when remote logout fails', async () => {
    const error = new Error('Logout request failed');
    mockedAuthStorage.getSession.mockReturnValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      tokenType: 'Bearer',
    });
    mockedLogoutApi.mockRejectedValue(error);

    await expect(logout()).rejects.toBe(error);

    expect(mockedClearAuthenticationSession).toHaveBeenCalledTimes(1);
  });

  it('clears local authentication when no stored session is available', async () => {
    mockedAuthStorage.getSession.mockReturnValue(null);

    await expect(logout()).resolves.toBeUndefined();

    expect(mockedLogoutApi).not.toHaveBeenCalled();
    expect(mockedClearAuthenticationSession).toHaveBeenCalledTimes(1);
  });
});
