import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import React from 'react';

import RegisterScreen from '../RegisterScreen';

const mockNavigate = jest.fn();
const mockRegister = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

jest.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({
    register: mockRegister,
  }),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        background: '#F8FAFC',
        border: {
          default: '#E2E8F0',
          subtle: '#E2E8F0',
        },
        text: {
          heading: '#0F172A',
          primary: '#0F172A',
          secondary: '#64748B',
          inverse: '#FFFFFF',
          error: '#DC2626',
        },
        primary: '#2563EB',
        surface: '#FFFFFF',
        error: '#DC2626',
        google: {
          red: '#EA4335',
          yellow: '#FBBC05',
          green: '#34A853',
          blue: '#4285F4',
        },
      },
    },
  }),
}));

jest.mock('../../../../shared/components', () => {
  const ReactModule = jest.requireActual('react');
  const ReactNativeModule = jest.requireActual('react-native');

  const MockAppScreen = (props: {
    children?: React.ReactNode;
    style?: unknown;
    contentContainerStyle?: unknown;
  }) => {
    return ReactModule.createElement(
      ReactNativeModule.View,
      {
        style: [props.style, props.contentContainerStyle],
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

  const MockAppInput = (props: {
    testID?: string;
    value?: string;
    onChangeText?: (value: string) => void;
    onBlur?: () => void;
    onSubmitEditing?: () => void;
    placeholder?: string;
    secureTextEntry?: boolean;
    accessibilityLabel?: string;
    editable?: boolean;
    keyboardType?: string;
    autoCapitalize?: string;
    autoComplete?: string;
    textContentType?: string;
    error?: string;
    label?: string;
    inputStyle?: unknown;
  }) => {
    return ReactModule.createElement(
      ReactNativeModule.View,
      null,
      props.label ? ReactModule.createElement(ReactNativeModule.Text, null, props.label) : null,
      ReactModule.createElement(ReactNativeModule.TextInput, {
        testID: props.testID,
        value: props.value,
        onChangeText: props.onChangeText,
        onBlur: props.onBlur,
        onSubmitEditing: props.onSubmitEditing,
        placeholder: props.placeholder,
        secureTextEntry: props.secureTextEntry,
        accessibilityLabel: props.accessibilityLabel,
        editable: props.editable,
        keyboardType: props.keyboardType,
        autoCapitalize: props.autoCapitalize,
        autoComplete: props.autoComplete,
        textContentType: props.textContentType,
        style: props.inputStyle,
      }),
      props.error ? ReactModule.createElement(ReactNativeModule.Text, null, props.error) : null,
    );
  };

  const MockAppButton = (props: {
    children?: React.ReactNode;
    onPress?: () => void;
    disabled?: boolean;
    loading?: boolean;
    accessibilityLabel?: string;
    testID?: string;
    variant?: string;
    style?: unknown;
  }) => {
    const content =
      typeof props.children === 'string' || typeof props.children === 'number'
        ? ReactModule.createElement(ReactNativeModule.Text, null, props.children)
        : props.children;

    return ReactModule.createElement(
      ReactNativeModule.Pressable,
      {
        testID: props.testID,
        onPress: props.onPress,
        disabled: props.disabled || props.loading,
        accessibilityRole: 'button',
        accessibilityLabel: props.accessibilityLabel,
        style: props.style,
      },
      content,
    );
  };

  const MockAppFeedback = (props: {
    testID?: string;
    title?: string;
    message?: string;
    style?: unknown;
  }) => {
    return ReactModule.createElement(
      ReactNativeModule.View,
      {
        testID: props.testID,
        style: props.style,
      },
      props.title ? ReactModule.createElement(ReactNativeModule.Text, null, props.title) : null,
      props.message ? ReactModule.createElement(ReactNativeModule.Text, null, props.message) : null,
    );
  };

  return {
    AppScreen: MockAppScreen,
    AppText: MockAppText,
    AppInput: MockAppInput,
    AppButton: MockAppButton,
    AppFeedback: MockAppFeedback,
  };
});

jest.mock('../../../../assets/svg', () => {
  const ReactModule = jest.requireActual('react');
  const ReactNativeModule = jest.requireActual('react-native');

  const MockGoogleIcon = () => {
    return ReactModule.createElement(ReactNativeModule.View, {
      testID: 'google-icon',
    });
  };

  return {
    GoogleIcon: MockGoogleIcon,
  };
});

jest.mock('../../../../shared/constants/routes', () => ({
  AUTH_ROUTES: {
    LOGIN: 'Login',
    REGISTER: 'Register',
  },
}));

jest.mock('../../../../shared/errors', () => ({
  handleAppError: jest.fn((error: { type?: string }) => ({
    error: {
      type: error?.type ?? 'UNKNOWN',
    },
    userFacing: {
      message:
        error?.type === 'CONFLICT'
          ? 'An account with this email already exists.'
          : error?.type === 'VALIDATION'
            ? 'Please check your information and try again.'
            : 'Something went wrong. Please try again.',
    },
  })),

  ErrorType: {
    NETWORK: 'NETWORK',
    TIMEOUT: 'TIMEOUT',
    API: 'API',
    AUTHENTICATION: 'AUTHENTICATION',
    AUTHORIZATION: 'AUTHORIZATION',
    VALIDATION: 'VALIDATION',
    NOT_FOUND: 'NOT_FOUND',
    CONFLICT: 'CONFLICT',
    UNKNOWN: 'UNKNOWN',
  },
}));

describe('RegisterScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRegister.mockReset();
  });

  it('renders the register screen', async () => {
    const screen = await render(<RegisterScreen />);

    expect(screen.getByRole('header', { name: 'Create Account' })).toBeTruthy();

    expect(screen.getByText('Start tracking your finances today.')).toBeTruthy();

    expect(screen.getByText('Already have an account?')).toBeTruthy();
    expect(screen.getByText('Sign In')).toBeTruthy();
    expect(screen.getByText('OR')).toBeTruthy();
    expect(screen.getByText('Continue with Google')).toBeTruthy();

    expect(screen.getByText('Full Name')).toBeTruthy();
    expect(screen.getByText('Email Address')).toBeTruthy();
    expect(screen.getByText('Password')).toBeTruthy();
    expect(screen.getByText('Confirm Password')).toBeTruthy();
  });

  it('renders the VanTrack logo', async () => {
    const screen = await render(<RegisterScreen />);

    expect(screen.getByLabelText('VanTrack logo')).toBeTruthy();
  });

  it('navigates to Login when Sign In is pressed', async () => {
    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Sign in'));
    });

    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  it('shows validation errors when submitting empty fields', async () => {
    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Create account'));
    });

    await waitFor(() => {
      expect(screen.getByText('Name is required')).toBeTruthy();
      expect(screen.getByText('Email is required')).toBeTruthy();
      expect(screen.getByText('Password is required')).toBeTruthy();
      expect(screen.getByText('Please confirm your password')).toBeTruthy();
    });

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows a validation error when passwords do not match', async () => {
    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter your full name'), 'John Doe');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'john@example.com');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your password'), 'Password123!');

      fireEvent.changeText(screen.getByPlaceholderText('Re-enter your password'), 'Different123!');
    });

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Create account'));
    });

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match')).toBeTruthy();
    });

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('shows password match feedback when passwords match', async () => {
    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter your password'), 'Password123!');

      fireEvent.changeText(screen.getByPlaceholderText('Re-enter your password'), 'Password123!');
    });

    await waitFor(() => {
      expect(screen.getByText('✓ Passwords match')).toBeTruthy();
    });
  });

  it('submits valid registration data without confirmPassword', async () => {
    mockRegister.mockResolvedValueOnce({
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
    });

    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter your full name'), 'John Doe');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'john@example.com');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your password'), 'Password123!');

      fireEvent.changeText(screen.getByPlaceholderText('Re-enter your password'), 'Password123!');
    });

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Create account'));
    });

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!',
      });
    });
  });

  it('navigates to Login after successful registration', async () => {
    mockRegister.mockResolvedValueOnce({
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
    });

    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter your full name'), 'John Doe');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'john@example.com');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your password'), 'Password123!');

      fireEvent.changeText(screen.getByPlaceholderText('Re-enter your password'), 'Password123!');
    });

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Create account'));
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('Login');
    });
  });

  it('shows an error when registration fails', async () => {
    mockRegister.mockRejectedValueOnce({
      type: 'CONFLICT',
    });

    const screen = await render(<RegisterScreen />);

    await act(async () => {
      fireEvent.changeText(screen.getByPlaceholderText('Enter your full name'), 'John Doe');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'john@example.com');

      fireEvent.changeText(screen.getByPlaceholderText('Enter your password'), 'Password123!');

      fireEvent.changeText(screen.getByPlaceholderText('Re-enter your password'), 'Password123!');
    });

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Create account'));
    });

    await waitFor(() => {
      expect(screen.getByText('An account with this email already exists.')).toBeTruthy();
    });

    expect(mockNavigate).not.toHaveBeenCalledWith('Login');
  });

  it('toggles password visibility', async () => {
    const screen = await render(<RegisterScreen />);

    const passwordInput = screen.getByPlaceholderText('Enter your password');

    const confirmPasswordInput = screen.getByPlaceholderText('Re-enter your password');

    expect(passwordInput.props.secureTextEntry).toBe(true);
    expect(confirmPasswordInput.props.secureTextEntry).toBe(true);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Show password'));
    });

    expect(passwordInput.props.secureTextEntry).toBe(false);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Hide password'));
    });

    expect(passwordInput.props.secureTextEntry).toBe(true);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Show confirm password'));
    });

    expect(confirmPasswordInput.props.secureTextEntry).toBe(false);

    await act(async () => {
      fireEvent.press(screen.getByLabelText('Hide confirm password'));
    });

    expect(confirmPasswordInput.props.secureTextEntry).toBe(true);
  });
});
