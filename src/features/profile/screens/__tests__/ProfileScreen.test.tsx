import { fireEvent, render } from '@testing-library/react-native';

import { useProfileFinancialOverview } from '../../hooks';
import { ProfileScreen } from '../ProfileScreen';

const mockProfileRefetch = jest.fn();
const mockDashboardRefetch = jest.fn();
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}));

jest.mock('../../hooks', () => ({
  useProfileFinancialOverview: jest.fn(),
}));

jest.mock('../../components', () => {
  const { Pressable, Text, View } = require('react-native');

  return {
    ConnectedServicesSection: () => <Text testID="connected-services">Services</Text>,
    FinancialOverview: ({ isError, isLoading }: { isError: boolean; isLoading: boolean }) => (
      <Text testID="financial-overview">
        {isError ? 'Financial error' : isLoading ? 'Loading' : 'Ready'}
      </Text>
    ),
    LogoutButton: () => <Text testID="logout-button">Logout</Text>,
    ProfileHeader: ({ initial }: { initial: string }) => (
      <Text testID="profile-header">{initial}</Text>
    ),
    ProfileMenuSection: ({
      title,
      items,
    }: {
      title: string;
      items: { label: string; onPress?: () => void }[];
    }) => (
      <View>
        <Text>{title}</Text>
        {items.map((item) => (
          <Pressable key={item.label} accessibilityLabel={item.label} onPress={item.onPress}>
            <Text>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    ),
    ProfileSummaryCard: ({ name, email }: { name: string; email: string | null }) => (
      <Text testID="profile-summary">{`${name}|${email ?? 'no-email'}`}</Text>
    ),
  };
});

jest.mock('../../../../shared/components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    AppErrorState: ({ error, onRetry }: { error: { message: string }; onRetry: () => void }) => (
      <View testID="profile-error">
        <Text>{error.message}</Text>
        <Button onPress={onRetry} title="Retry" />
      </View>
    ),
    AppScreen: ({
      children,
      scrollable,
      scrollViewProps,
    }: {
      children: React.ReactNode;
      scrollable?: boolean;
      scrollViewProps?: { refreshControl?: React.ReactNode };
    }) => (
      <View scrollable={scrollable} testID="profile-screen">
        <View testID="profile-refresh-control">{scrollViewProps?.refreshControl}</View>
        {children}
      </View>
    ),
  };
});

jest.mock('../../../../shared/errors/errorHandler', () => ({
  handleAppError: () => ({ userFacing: { message: 'Unable to load profile' } }),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: { backgroundSubtle: '#F7F8FC' },
      spacing: { sm: 8, lg: 24, sectionGap: 20 },
    },
  }),
}));

const mockedUseProfileFinancialOverview = jest.mocked(useProfileFinancialOverview);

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

describe('ProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedUseProfileFinancialOverview.mockReturnValue({
      monthlyBudget: 40000,
      spent: 32650,
      remaining: 7350,
      profileQuery: {
        data: profile,
        isError: false,
        isRefetching: false,
        refetch: mockProfileRefetch,
      },
      dashboardQuery: {
        isError: false,
        isLoading: false,
        isRefetching: false,
        refetch: mockDashboardRefetch,
      },
    } as never);
  });

  it('renders actual profile data and all primary sections', async () => {
    const { getByTestId, getByText } = await render(<ProfileScreen />);

    expect(getByTestId('profile-screen').props.scrollable).toBe(true);
    expect(getByTestId('profile-header').props.children).toBe('A');
    expect(getByTestId('profile-summary').props.children).toBe('Aarthik|aarthik@example.com');
    expect(getByText('Account')).toBeTruthy();
    expect(getByTestId('connected-services')).toBeTruthy();
    expect(getByText('App')).toBeTruthy();
    expect(getByTestId('logout-button')).toBeTruthy();
  });

  it('opens Categories from Manage Categories', async () => {
    const { getByLabelText } = await render(<ProfileScreen />);

    fireEvent.press(getByLabelText('Manage Categories'));

    expect(mockNavigate).toHaveBeenCalledWith('Categories');
  });

  it('shows profile error feedback and allows recovery', async () => {
    mockedUseProfileFinancialOverview.mockReturnValue({
      monthlyBudget: null,
      spent: null,
      remaining: null,
      profileQuery: {
        data: undefined,
        isError: true,
        error: new Error('Profile failed'),
        isRefetching: false,
        refetch: mockProfileRefetch,
      },
      dashboardQuery: {
        isError: false,
        isLoading: false,
        isRefetching: false,
        refetch: mockDashboardRefetch,
      },
    } as never);
    const { getByRole, getByTestId } = await render(<ProfileScreen />);

    expect(getByTestId('profile-error')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: 'Retry' }));
    expect(mockProfileRefetch).toHaveBeenCalledTimes(1);
  });

  it('keeps valid profile content visible when financial data fails', async () => {
    mockedUseProfileFinancialOverview.mockReturnValue({
      monthlyBudget: 40000,
      spent: null,
      remaining: null,
      profileQuery: {
        data: profile,
        isError: false,
        isRefetching: false,
        refetch: mockProfileRefetch,
      },
      dashboardQuery: {
        isError: true,
        isLoading: false,
        isRefetching: false,
        refetch: mockDashboardRefetch,
      },
    } as never);
    const { getByTestId } = await render(<ProfileScreen />);

    expect(getByTestId('profile-summary').props.children).toBe('Aarthik|aarthik@example.com');
    expect(getByTestId('financial-overview').props.children).toBe('Financial error');
  });

  it('uses safe fallback content and refetches both data sources on pull-to-refresh', async () => {
    mockedUseProfileFinancialOverview.mockReturnValue({
      monthlyBudget: null,
      spent: null,
      remaining: null,
      profileQuery: {
        data: { ...profile, name: '', email: '' },
        isError: false,
        isRefetching: false,
        refetch: mockProfileRefetch,
      },
      dashboardQuery: {
        isError: false,
        isLoading: true,
        isRefetching: false,
        refetch: mockDashboardRefetch,
      },
    } as never);
    const { getByTestId } = await render(<ProfileScreen />);

    expect(getByTestId('profile-header').props.children).toBe('?');
    expect(getByTestId('profile-summary').props.children).toBe('User|no-email');
    expect(getByTestId('financial-overview').props.children).toBe('Loading');

    const refreshControl = getByTestId('profile-refresh-control').props.children;
    refreshControl.props.onRefresh();

    expect(mockProfileRefetch).toHaveBeenCalledTimes(1);
    expect(mockDashboardRefetch).toHaveBeenCalledTimes(1);
  });
});
