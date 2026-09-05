import { StyleSheet, View } from 'react-native';

import { useTheme } from '../../theme';
import { AppScreen } from '../screen';
import { AppText } from '../text';
import { LoadingIndicator } from './LoadingIndicator';

export interface LoadingScreenProps {
  message?: string;
  size?: 'small' | 'large';
  testID?: string;
}

export const LoadingScreen = ({ message, size = 'large', testID }: LoadingScreenProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    content: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },

    message: {
      marginTop: theme.spacing.sm,
      color: theme.colors.text.secondary,
      textAlign: 'center',
    },
  });

  return (
    <AppScreen>
      <View testID={testID} style={styles.content}>
        <LoadingIndicator accessibilityLabel={message ?? 'Loading'} size={size} />

        {message ? (
          <AppText variant="bodySmall" style={styles.message}>
            {message}
          </AppText>
        ) : null}
      </View>
    </AppScreen>
  );
};
