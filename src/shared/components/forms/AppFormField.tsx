import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme';

export interface AppFormFieldProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppFormField = ({ children, style, testID }: AppFormFieldProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      marginBottom: theme.spacing.md,
    },
  });

  return (
    <View testID={testID} style={[styles.container, style]}>
      {children}
    </View>
  );
};
