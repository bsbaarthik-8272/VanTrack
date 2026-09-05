import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { useTheme } from '../../theme';

export type AppDividerOrientation = 'horizontal' | 'vertical';

export interface AppDividerProps {
  orientation?: AppDividerOrientation;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppDivider = ({ orientation = 'horizontal', style, testID }: AppDividerProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    horizontal: {
      width: '100%',
      height: 1,
      backgroundColor: theme.colors.border.default,
    },

    vertical: {
      width: 1,
      height: '100%',
      backgroundColor: theme.colors.border.default,
    },
  });

  return (
    <View
      testID={testID}
      accessibilityRole="none"
      style={[orientation === 'horizontal' ? styles.horizontal : styles.vertical, style]}
    />
  );
};
