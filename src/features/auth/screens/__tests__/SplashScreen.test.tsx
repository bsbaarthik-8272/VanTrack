import { render } from '@testing-library/react-native';
import React from 'react';

import SplashScreen from '../SplashScreen';

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: '#F8FAFC',
        border: {
          subtle: '#E2E8F0',
        },
        text: {
          heading: '#0F172A',
          secondary: '#64748B',
        },
        primary: '#2563EB',
      },
    },
  }),
}));

jest.mock('../../../../shared/components', () => {
  const ReactModule = jest.requireActual('react');
  const ReactNativeModule = jest.requireActual('react-native');

  const MockAppScreen = (props: { children?: React.ReactNode; style?: unknown }) => {
    return ReactModule.createElement(
      ReactNativeModule.View,
      {
        style: props.style,
      },
      props.children,
    );
  };

  const MockAppText = (props: {
    children?: React.ReactNode;
    style?: unknown;
    testID?: string;
    accessibilityRole?: string;
    accessibilityLabel?: string;
  }) => {
    return ReactModule.createElement(
      ReactNativeModule.Text,
      {
        style: props.style,
        testID: props.testID,
        accessibilityRole: props.accessibilityRole,
        accessibilityLabel: props.accessibilityLabel,
      },
      props.children,
    );
  };

  const MockLoadingIndicator = (props: {
    testID?: string;
    size?: 'small' | 'large';
    color?: string;
  }) => {
    return ReactModule.createElement(ReactNativeModule.ActivityIndicator, {
      testID: props.testID ?? 'loading-indicator',
      size: props.size,
      color: props.color,
    });
  };

  return {
    AppScreen: MockAppScreen,
    AppText: MockAppText,
    LoadingIndicator: MockLoadingIndicator,
  };
});

describe('SplashScreen', () => {
  it('renders the VanTrack branding', async () => {
    const screen = await render(<SplashScreen />);

    expect(screen.getByText('VanTrack')).toBeTruthy();

    expect(screen.getByText('Smart Finance, effortlessly managed')).toBeTruthy();
  });

  it('renders the application version', async () => {
    const screen = await render(<SplashScreen />);

    expect(screen.getByText('Version 1.0')).toBeTruthy();
  });

  it('renders the authentication security message', async () => {
    const screen = await render(<SplashScreen />);

    expect(screen.getByText('Secured by authentication')).toBeTruthy();
  });

  it('renders exactly one loading indicator', async () => {
    const screen = await render(<SplashScreen />);

    expect(screen.getAllByTestId('loading-indicator')).toHaveLength(1);
  });

  it('renders the loading indicator with progressbar accessibility', async () => {
    const screen = await render(<SplashScreen />);

    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });
});
