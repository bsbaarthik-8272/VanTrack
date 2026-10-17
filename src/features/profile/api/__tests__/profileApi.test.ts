import { apiClient } from '../../../../shared/api';
import { getProfile } from '../profileApi';

jest.mock('../../../../shared/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}));

const mockedApiClient = jest.mocked(apiClient);

describe('profileApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests the authenticated user profile', async () => {
    const profile = {
      id: 1,
      name: 'Aarthik',
      email: 'aarthik@example.com',
      currency: 'INR',
      timezone: 'Asia/Kolkata',
      monthlyBudget: 40000,
      notificationsEnabled: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    };
    mockedApiClient.get.mockResolvedValue({ data: profile });

    await expect(getProfile()).resolves.toEqual(profile);

    expect(mockedApiClient.get).toHaveBeenCalledWith('/api/v1/auth/profile');
  });

  it('propagates profile API failures', async () => {
    const error = new Error('Profile request failed');
    mockedApiClient.get.mockRejectedValue(error);

    await expect(getProfile()).rejects.toBe(error);
  });
});
