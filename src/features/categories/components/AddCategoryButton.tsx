import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { useTheme } from '../../../shared/theme';

/** Category creation is not supported by the verified backend contract. */
export const AddCategoryButton = () => {
  const { theme } = useTheme();

  return (
    <View
      accessible
      accessibilityLabel="Add category unavailable"
      accessibilityRole="button"
      accessibilityState={{ disabled: true }}
      style={[styles.button, { backgroundColor: theme.colors.primary }]}
    >
      <Svg height={34} viewBox="0 0 34 34" width={34}>
        <Path
          d="M17 6v22M6 17h22"
          stroke={theme.colors.text.inverse}
          strokeLinecap="round"
          strokeWidth={3}
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 32,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.35,
    shadowRadius: 30,
    elevation: 8,
  },
});
