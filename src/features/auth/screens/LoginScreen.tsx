import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import VanTrackLogo from '../../../assets/images/vantrack_auth_logo.png';
import { GoogleIcon } from '../../../assets/svg';
import { AppButton, AppFeedback, AppInput, AppScreen, AppText } from '../../../shared/components';
import { AUTH_ROUTES } from '../../../shared/constants/routes';
import { handleAppError } from '../../../shared/errors';
import { ErrorType } from '../../../shared/errors/AppError';
import { useTheme } from '../../../shared/theme';
import type { AuthStackParamList } from '../../../shared/types/navigation';
import { useAuth } from '../hooks/useAuth';
import { type LoginFormValues, loginSchema } from '../validation';

const LOGIN_AUTHENTICATION_ERROR =
  'Invalid email or password. Please check your credentials and try again.';

const LOGIN_GENERIC_ERROR = 'Something went wrong. Please try again.';

const LOGIN_ERROR_DISPLAY_DURATION = 4000;

const LOGIN_SUCCESS_TITLE = "You're good to go!";

const LOGIN_SUCCESS_MESSAGE = 'Signing you in…';

type LoginNavigationProp = NativeStackNavigationProp<AuthStackParamList, typeof AUTH_ROUTES.LOGIN>;

const LoginScreen = (): React.JSX.Element => {
  const { theme } = useTheme();
  const { login } = useAuth();

  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const navigation = useNavigation<LoginNavigationProp>();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
    mode: 'onBlur',
  });

  /*
   * Error popup automatically disappears after 4 seconds.
   */
  useEffect(() => {
    if (!loginError) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setLoginError(null);
    }, LOGIN_ERROR_DISPLAY_DURATION);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [loginError]);

  const handleCreateAccount = (): void => {
    if (isSubmitting) {
      return;
    }

    navigation.navigate(AUTH_ROUTES.REGISTER);
  };

  const handleLogin = async (values: LoginFormValues): Promise<void> => {
    setLoginError(null);
    setLoginSuccess(false);

    try {
      await login(
        {
          email: values.email,
          password: values.password,
        },
        {
          onSuccess: () => {
            setLoginSuccess(true);
          },
        },
      );
    } catch (error: unknown) {
      setLoginSuccess(false);

      const handledError = handleAppError(error);

      if (handledError.error.type === ErrorType.AUTHENTICATION) {
        setLoginError(LOGIN_AUTHENTICATION_ERROR);
        return;
      }

      setLoginError(LOGIN_GENERIC_ERROR);
    }
  };

  const showFeedback = loginError !== null || loginSuccess;

  return (
    <AppScreen edges={['left', 'right']} contentContainerStyle={styles.screenContent}>
      <View style={styles.content}>
        {showFeedback ? (
          <View pointerEvents="none" style={styles.feedbackOverlay}>
            {loginSuccess ? (
              <AppFeedback
                testID="login-success"
                variant="success"
                title={LOGIN_SUCCESS_TITLE}
                message={LOGIN_SUCCESS_MESSAGE}
                style={styles.feedback}
              />
            ) : (
              <AppFeedback
                testID="login-error"
                variant="error"
                title="Unable to sign in"
                message={loginError ?? LOGIN_GENERIC_ERROR}
                style={styles.feedback}
              />
            )}
          </View>
        ) : null}

        {/* Top Section */}
        <View style={styles.topSection}>
          <View style={styles.iconRow}>
            <Image
              source={VanTrackLogo}
              resizeMode="contain"
              style={styles.logo}
              accessibilityLabel="VanTrack logo"
              accessibilityRole="image"
            />
          </View>

          <View style={styles.titleRow}>
            <AppText
              accessibilityRole="header"
              style={[
                styles.title,
                {
                  color: theme.colors.text.heading,
                },
              ]}
            >
              Welcome Back
            </AppText>
          </View>

          <View style={styles.subtitleRow}>
            <AppText
              style={[
                styles.subtitle,
                {
                  color: theme.colors.text.secondary,
                },
              ]}
            >
              Sign in to continue managing your finances.
            </AppText>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={[styles.field, styles.passwordField]}>
                <AppInput
                  accessibilityLabel="Email address"
                  autoCapitalize="none"
                  autoComplete="email"
                  editable={!isSubmitting}
                  error={errors.email?.message}
                  keyboardType="email-address"
                  label="Email Address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="Enter your email address"
                  textContentType="emailAddress"
                  value={value}
                />
              </View>
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={styles.field}>
                <AppInput
                  accessibilityLabel="Password"
                  autoCapitalize="none"
                  autoComplete="password"
                  editable={!isSubmitting}
                  error={errors.password?.message}
                  label="Password"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  onSubmitEditing={handleSubmit(handleLogin)}
                  placeholder="Enter your password"
                  secureTextEntry={!isPasswordVisible}
                  textContentType="password"
                  value={value}
                  inputStyle={styles.passwordInput}
                />

                <Pressable
                  accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                  accessibilityRole="button"
                  disabled={isSubmitting}
                  onPress={() => setIsPasswordVisible((visible) => !visible)}
                  style={styles.passwordToggle}
                >
                  <AppText
                    style={[
                      styles.passwordToggleText,
                      {
                        color: theme.colors.primary,
                      },
                    ]}
                  >
                    {isPasswordVisible ? 'Hide' : 'Show'}
                  </AppText>
                </Pressable>
              </View>
            )}
          />

          <AppButton
            accessibilityLabel="Forgot password"
            disabled={isSubmitting}
            variant="text"
            style={styles.forgotButton}
          >
            Forgot Password?
          </AppButton>

          <AppButton
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleSubmit(handleLogin)}
            style={styles.continueButton}
          >
            Continue
          </AppButton>

          {/* Divider Row */}
          <View style={styles.dividerSection}>
            <View
              style={[
                styles.divider,
                {
                  backgroundColor: theme.colors.border.default,
                },
              ]}
            />

            <AppText
              style={[
                styles.orText,
                {
                  color: theme.colors.text.secondary,
                },
              ]}
            >
              OR
            </AppText>

            <View
              style={[
                styles.divider,
                {
                  backgroundColor: theme.colors.border.default,
                },
              ]}
            />
          </View>

          {/* Google Button */}
          <AppButton
            accessibilityLabel="Continue with Google"
            disabled={isSubmitting}
            variant="outline"
            style={[
              styles.googleButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border.default,
              },
            ]}
          >
            <View style={styles.googleContent}>
              <GoogleIcon colors={theme.colors.google} />

              <AppText
                style={[
                  styles.googleButtonText,
                  {
                    color: theme.colors.text.heading,
                  },
                ]}
              >
                Continue with Google
              </AppText>
            </View>
          </AppButton>
        </View>

        {/* Bottom Section */}
        <View style={styles.bottomSection}>
          <AppText
            style={[
              styles.registerPrompt,
              {
                color: theme.colors.text.secondary,
              },
            ]}
          >
            Don't have an account?
          </AppText>

          <AppButton
            accessibilityLabel="Create account"
            disabled={isSubmitting}
            onPress={handleCreateAccount}
            variant="text"
            style={styles.createAccountButton}
          >
            Create Account
          </AppButton>
        </View>
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 56,
    paddingBottom: 40,
  },

  content: {
    width: '100%',
    flex: 1,
    alignItems: 'center',
    gap: 12,
    paddingTop: 56,
    paddingBottom: 40,
    paddingHorizontal: 16,
  },

  /*
   * Shared feedback popup position.
   *
   * Both error and success feedback use exactly the same
   * position and layout. Only the AppFeedback variant changes.
   */
  feedbackOverlay: {
    paddingTop: 630,
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    zIndex: 100,
    elevation: 100,
    alignItems: 'center',
  },

  feedback: {
    width: '100%',
  },

  topSection: {
    width: '100%',
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },

  iconRow: {
    width: '100%',
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo: {
    width: 56,
    height: 56,
  },

  titleRow: {
    width: '100%',
    height: 33,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    width: 274,
    height: 33,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 39,
    textAlign: 'center',
  },

  subtitleRow: {
    width: '100%',
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  subtitle: {
    width: 313,
    height: 22,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    textAlign: 'center',
  },

  formSection: {
    width: '100%',
    height: 376,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    overflow: 'hidden',
  },

  field: {
    width: '100%',
    height: 78,
  },

  passwordField: {
    position: 'relative',
  },

  passwordInput: {
    paddingRight: 64,
  },

  passwordToggle: {
    position: 'absolute',
    top: 39,
    right: 15,
    width: 35,
    height: 16,
    justifyContent: 'center',
  },

  passwordToggleText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
    textAlign: 'center',
  },

  forgotButton: {
    alignSelf: 'flex-end',
    width: '100%',
    height: 19,
    minHeight: 19,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },

  continueButton: {
    width: '100%',
    height: 52,
    minHeight: 52,
    borderRadius: 16,
  },

  dividerSection: {
    width: '100%',
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  divider: {
    width: 115,
    height: 1,
    flex: 0,
  },

  orText: {
    width: 17,
    height: 15,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 15,
    textAlign: 'center',
  },

  googleButton: {
    width: 220,
    height: 52,
    minHeight: 52,
    borderRadius: 16,
  },

  googleContent: {
    width: 220,
    height: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  googleButtonText: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 18,
  },

  bottomSection: {
    width: '100%',
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  registerPrompt: {
    width: 144,
    height: 16,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
    textAlign: 'center',
  },

  createAccountButton: {
    width: 106,
    height: 17,
    minHeight: 17,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
});

export default LoginScreen;
