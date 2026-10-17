import { fireEvent, render } from '@testing-library/react-native';
import { View } from 'react-native';

import { FinancialOverview } from '../FinancialOverview';
import { ProfileHeader } from '../ProfileHeader';
import { ProfileMenuRow } from '../ProfileMenuRow';
import { ProfileMenuSection } from '../ProfileMenuSection';
import { ProfileSummaryCard } from '../ProfileSummaryCard';
import { ServiceStatusBadge } from '../ServiceStatusBadge';

jest.mock('react-native-linear-gradient', () => {
  const { View: NativeView } = require('react-native');

  return NativeView;
});

jest.mock('../../../../shared/components', () => {
  const { Pressable, Text: NativeText, View: NativeView } = require('react-native');

  return {
    AppCard: ({ children, ...props }: { children: React.ReactNode }) => (
      <NativeView {...props}>{children}</NativeView>
    ),
    AppIcon: ({ name }: { name: string }) => <NativeText>{name}</NativeText>,
    AppText: ({ children, ...props }: { children: React.ReactNode }) => (
      <NativeText {...props}>{children}</NativeText>
    ),
    AppButton: ({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) => (
      <Pressable accessibilityRole="button" onPress={onPress}>
        <NativeText>{children}</NativeText>
      </Pressable>
    ),
  };
});

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        primary: '#2563EB',
        surface: '#FFFFFF',
        surfaceMuted: '#E6EDF9',
        surfaceSubtle: '#F8FAFC',
        disabled: '#94A3B8',
        text: {
          primary: '#1E293B',
          secondary: '#64748B',
          heading: '#1E293B',
          pageTitle: '#17203A',
          pageSubtitle: '#64748B',
          inverse: '#FFFFFF',
        },
        border: { subtle: '#E8EDF5', strong: '#E2E8F0' },
        status: {
          success: '#16A34A',
          successSurface: '#DCFCE7',
          error: '#DC2626',
          info: '#2563EB',
          infoSurface: '#DBEAFE',
        },
      },
      spacing: { xs: 4, sm: 8, md: 16, lg: 24, sectionInset: 22, cardInset: 14 },
      radius: { lg: 12, card: 18, xxl: 24, full: 9999 },
      dimensions: { dashboardAvatarSize: 52 },
      shadows: { header: {} },
    },
  }),
}));

describe('Profile components', () => {
  it('renders the header and summary with real profile fixture values', async () => {
    const { getByLabelText, getByText } = await render(
      <View>
        <ProfileHeader initial="A" />
        <ProfileSummaryCard email="aarthik@example.com" initial="A" name="Aarthik" />
      </View>,
    );

    expect(getByText('Profile')).toBeTruthy();
    expect(getByText('Manage your account & preferences')).toBeTruthy();
    expect(getByLabelText('Profile initial A')).toBeTruthy();
    expect(getByText('Aarthik')).toBeTruthy();
    expect(getByText('aarthik@example.com')).toBeTruthy();
    expect(getByLabelText('Profile summary for Aarthik')).toBeTruthy();
  });

  it('renders normal, zero-budget, missing, and overspent financial values safely', async () => {
    const normal = await render(
      <FinancialOverview
        currency="INR"
        data={{ monthlyBudget: 40000, spent: 32650, remaining: 7350 }}
        isError={false}
        isLoading={false}
      />,
    );
    expect(normal.getByText(/40,000/)).toBeTruthy();
    expect(normal.getByText(/32,650/)).toBeTruthy();
    expect(normal.getByText(/7,350/)).toBeTruthy();

    const zero = await render(
      <FinancialOverview
        currency="INR"
        data={{ monthlyBudget: 0, spent: 0, remaining: 0 }}
        isError={false}
        isLoading={false}
      />,
    );
    expect(zero.getAllByText(/0/)).toHaveLength(3);

    const missing = await render(
      <FinancialOverview
        data={{ monthlyBudget: null, spent: null, remaining: null }}
        isError={false}
        isLoading={false}
      />,
    );
    expect(missing.getAllByText('Not available')).toHaveLength(3);

    const overspent = await render(
      <FinancialOverview
        currency="INR"
        data={{ monthlyBudget: 100, spent: 150, remaining: -50 }}
        isError={false}
        isLoading={false}
      />,
    );
    expect(
      overspent.getAllByText(/50/).some((node) => String(node.props.children).includes('-')),
    ).toBe(true);
  });

  it('provides accessible unavailable rows and invokes available row actions', async () => {
    const onPress = jest.fn();
    const { getByLabelText, getByRole } = await render(
      <View>
        <ProfileMenuSection
          items={[{ icon: 'person', label: 'Personal Information' }]}
          title="Account"
        />
        <ProfileMenuRow icon="settings" label="Available destination" onPress={onPress} />
      </View>,
    );

    expect(getByLabelText('Personal Information. Unavailable')).toBeTruthy();
    fireEvent.press(getByRole('button', { name: 'Available destination' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders semantic connected, enabled, disconnected, and unavailable service states', async () => {
    const { getByText } = await render(
      <View>
        <ServiceStatusBadge status={{ state: 'connected', label: 'Connected' }} />
        <ServiceStatusBadge status={{ state: 'enabled', label: 'Enabled' }} />
        <ServiceStatusBadge status={{ state: 'disconnected', label: 'Disconnected' }} />
        <ServiceStatusBadge status={{ state: 'unavailable', label: 'Unavailable' }} />
      </View>,
    );

    expect(getByText('Connected')).toBeTruthy();
    expect(getByText('Enabled')).toBeTruthy();
    expect(getByText('Disconnected')).toBeTruthy();
    expect(getByText('Unavailable')).toBeTruthy();
  });
});
