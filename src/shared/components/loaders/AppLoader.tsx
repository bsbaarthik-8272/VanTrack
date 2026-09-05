import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from '../text';
import { LoadingIndicator } from './LoadingIndicator';

export interface AppLoaderProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'large';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppLoader = ({
  message,
  fullScreen = false,
  size = 'large',
  style,
  testID,
}: AppLoaderProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.md,
    },

    fullScreen: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },

    message: {
      marginTop: theme.spacing.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      accessibilityLabel={message ?? 'Loading'}
      style={[styles.container, fullScreen && styles.fullScreen, style]}
    >
      <LoadingIndicator size={size} accessibilityLabel={message ?? 'Loading'} />

      {message ? (
        <AppText variant="bodySmall" style={styles.message}>
          {message}
        </AppText>
      ) : null}
    </View>
  );
};
