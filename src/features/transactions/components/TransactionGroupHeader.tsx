import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

export type TransactionGroupHeaderProps = {
  title: string;
};

export const TransactionGroupHeader = ({ title }: TransactionGroupHeaderProps) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          marginTop: theme.spacing.sm,
          marginBottom: theme.spacing.xs,
        },
      ]}
    >
      <AppText
        variant="sectionLabel"
        style={{
          color: theme.colors.text.primary,
        }}
      >
        {title}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
