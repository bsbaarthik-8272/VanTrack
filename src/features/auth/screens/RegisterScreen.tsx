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
import { useTheme } from '../../../shared/theme';
import type { AuthStackParamList } from '../../../shared/types/navigation';
import { useAuth } from '../hooks/useAuth';
import { type RegisterFormValues, registerSchema } from '../validation';

const REGISTER_FEEDBACK_DURATION = 4000;

const REGISTER_SUCCESS_TITLE = "You're good to go!";

const REGISTER_SUCCESS_MESSAGE = 'Account created successfully.';

const REGISTER_GENERIC_ERROR = 'Something went wrong. Please try again.';

type RegisterNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  typeof AUTH_ROUTES.REGISTER
>;

const RegisterScreen = (): React.JSX.Element => {
  const { theme } = useTheme();
  const { register } = useAuth();
  const navigation = useNavigation<RegisterNavigationProp>();

  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState(false);

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
    mode: 'onBlur',
  });

  const password = watch('password');
  const confirmPassword = watch('confirmPassword');

  const passwordsMatch =
    password.length > 0 && confirmPassword.length > 0 && password === confirmPassword;

  /*
   * Automatically remove error feedback after 4 seconds.
   */
  useEffect(() => {
    if (!registerError) {
      return;
    }

    const timeoutId = setTimeout(() => {
      setRegisterError(null);
    }, REGISTER_FEEDBACK_DURATION);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [registerError]);

  const onSubmit = async (values: RegisterFormValues): Promise<void> => {
    setRegisterError(null);
    setRegisterSuccess(false);

    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      /*
       * Show the same AppFeedback style used by Login,
       * but with the success/green variant.
       */
      setRegisterSuccess(true);

      /*
       * Keep the success feedback visible for 4 seconds
       * before moving the user to Login.
       */
      await new Promise<void>((resolve) => {
        setTimeout(resolve, REGISTER_FEEDBACK_DURATION);
      });

      navigation.navigate(AUTH_ROUTES.LOGIN);
    } catch (error: unknown) {
      setRegisterSuccess(false);

      const handledError = handleAppError(error);

      setRegisterError(handledError.userFacing.message || REGISTER_GENERIC_ERROR);
    }
  };

  const handleSignIn = (): void => {
    if (isSubmitting) {
      return;
    }

    navigation.navigate(AUTH_ROUTES.LOGIN);
  };

  const showFeedback = registerError !== null || registerSuccess;

  return (
    <AppScreen scrollable edges={['left', 'right']} contentContainerStyle={styles.screenContent}>
      <View style={styles.content}>
        {showFeedback ? (
          <View pointerEvents="none" style={styles.feedbackOverlay}>
            {registerSuccess ? (
              <AppFeedback
                testID="register-success"
                variant="success"
                title={REGISTER_SUCCESS_TITLE}
                message={REGISTER_SUCCESS_MESSAGE}
                style={styles.feedback}
              />
            ) : (
              <AppFeedback
                testID="register-error"
                variant="error"
                title="Unable to create account"
                message={registerError ?? REGISTER_GENERIC_ERROR}
                style={styles.feedback}
              />
            )}
          </View>
        ) : null}

        {/* Top Section */}
        <View style={styles.topSection}>
          <View style={styles.topBar} />

          <Image
            source={VanTrackLogo}
            resizeMode="contain"
            style={styles.logo}
            accessibilityLabel="VanTrack logo"
            accessibilityRole="image"
          />

          <AppText
            accessibilityRole="header"
            style={[
              styles.title,
              {
                color: theme.colors.text.heading,
              },
            ]}
          >
            Create Account
          </AppText>

          <AppText
            style={[
              styles.subtitle,
              {
                color: theme.colors.text.secondary,
              },
            ]}
          >
            Start tracking your finances today.
          </AppText>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          {/* Full Name */}
          <View style={styles.field}>
            <Controller
              control={control}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  accessibilityLabel="Full name"
                  autoCapitalize="words"
                  autoCorrect={false}
                  editable={!isSubmitting}
                  error={errors.name?.message}
                  label="Full Name"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="Enter your full name"
                  textContentType="name"
                  value={value}
                />
              )}
            />
          </View>

          {/* Email Address */}
          <View style={styles.field}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <AppInput
                  accessibilityLabel="Email address"
                  autoCapitalize="none"
                  autoComplete="email"
                  autoCorrect={false}
                  editable={!isSubmitting}
                  error={errors.email?.message}
                  keyboardType="email-address"
                  label="Email Address"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  placeholder="Enter your email"
                  textContentType="emailAddress"
                  value={value}
                />
              )}
            />
          </View>

          {/* Password */}
          <View style={styles.field}>
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.passwordField}>
                  <AppInput
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete="password-new"
                    autoCorrect={false}
                    editable={!isSubmitting}
                    error={errors.password?.message}
                    label="Password"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    placeholder="Enter your password"
                    secureTextEntry={!isPasswordVisible}
                    textContentType="newPassword"
                    value={value}
                    inputStyle={styles.passwordInput}
                  />

                  <Pressable
                    accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                    accessibilityRole="button"
                    disabled={isSubmitting}
                    hitSlop={8}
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
          </View>

          {/* Confirm Password */}
          <View style={styles.field}>
            <Controller
              control={control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.passwordField}>
                  <AppInput
                    accessibilityLabel="Confirm password"
                    autoCapitalize="none"
                    autoComplete="password-new"
                    autoCorrect={false}
                    editable={!isSubmitting}
                    error={errors.confirmPassword?.message}
                    label="Confirm Password"
                    onBlur={onBlur}
                    onChangeText={onChange}
                    placeholder="Re-enter your password"
                    secureTextEntry={!isConfirmPasswordVisible}
                    textContentType="newPassword"
                    value={value}
                    inputStyle={styles.passwordInput}
                  />

                  <Pressable
                    accessibilityLabel={
                      isConfirmPasswordVisible ? 'Hide confirm password' : 'Show confirm password'
                    }
                    accessibilityRole="button"
                    disabled={isSubmitting}
                    hitSlop={8}
                    onPress={() => setIsConfirmPasswordVisible((visible) => !visible)}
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
                      {isConfirmPasswordVisible ? 'Hide' : 'Show'}
                    </AppText>
                  </Pressable>
                </View>
              )}
            />
          </View>

          {/* Password Match */}
          <View style={styles.passwordMatchRow}>
            {passwordsMatch && !errors.confirmPassword ? (
              <AppText
                style={[
                  styles.passwordMatch,
                  {
                    color: theme.colors.primary,
                  },
                ]}
              >
                ✓ Passwords match
              </AppText>
            ) : null}
          </View>

          {/* Create Account */}
          <AppButton
            accessibilityLabel="Create account"
            disabled={isSubmitting}
            loading={isSubmitting}
            onPress={handleSubmit(onSubmit)}
            style={styles.createAccountButton}
          >
            Create Account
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
              styles.bottomPrompt,
              {
                color: theme.colors.text.secondary,
              },
            ]}
          >
            Already have an account?
          </AppText>

          <Pressable
            accessibilityLabel="Sign in"
            accessibilityRole="button"
            disabled={isSubmitting}
            hitSlop={8}
            onPress={handleSignIn}
          >
            <AppText
              style={[
                styles.signInText,
                {
                  color: theme.colors.primary,
                },
              ]}
            >
              Sign In
            </AppText>
          </Pressable>
        </View>
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
  },

  content: {
    width: 342,
    flexGrow: 1,
    alignSelf: 'center',
    justifyContent: 'space-between',
  },

  /*
   * Shared top feedback popup.
   *
   * The popup is absolutely positioned so it does not
   * affect the Register screen's Figma layout.
   */
  feedbackOverlay: {
    paddingTop: 710,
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
    width: 342,
    height: 231,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  topBar: {
    width: 342,
    height: 24,
    padding: 10,
  },

  logo: {
    width: 56,
    height: 56,
  },

  title: {
    width: 276,
    height: 33,
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 39,
    textAlign: 'center',
  },

  subtitle: {
    width: 248,
    height: 22,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
    textAlign: 'center',
  },

  formSection: {
    width: 342,
    height: 568,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    position: 'relative',
  },

  field: {
    width: 342,
    height: 78,
  },

  passwordField: {
    width: 342,
    height: 78,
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
    alignItems: 'center',
    justifyContent: 'center',
  },

  passwordToggleText: {
    width: 35,
    height: 16,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
    textAlign: 'center',
  },

  passwordMatchRow: {
    width: 342,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  passwordMatch: {
    width: 125,
    height: 16,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
    textAlign: 'center',
  },

  createAccountButton: {
    width: 342,
    height: 52,
    minHeight: 52,
    borderRadius: 16,
  },

  dividerSection: {
    width: 342,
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
    width: 342,
    height: 53,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  bottomPrompt: {
    width: 158,
    height: 16,
    fontSize: 13,
    fontWeight: '400',
    lineHeight: 16,
    textAlign: 'center',
  },

  signInText: {
    width: 46,
    height: 17,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 17,
    textAlign: 'center',
  },
});

export default RegisterScreen;
