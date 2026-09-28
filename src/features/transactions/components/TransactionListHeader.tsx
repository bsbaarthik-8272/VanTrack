import { StyleSheet, View } from 'react-native';

import { AppText } from '../../../shared/components/text';
import { useTheme } from '../../../shared/theme';

export interface TransactionListHeaderProps {
  title?: string;
  count?: number;
}

export const TransactionListHeader = ({
  title = 'Transactions',
  count,
}: TransactionListHeaderProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
    },

    title: {
      color: theme.colors.text.heading,
    },

    count: {
      color: theme.colors.text.secondary,
    },
  });

  return (
    <View style={styles.container}>
      <AppText variant="heading3" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>

      {count !== undefined ? (
        <AppText variant="bodySmall" accessibilityRole="text" style={styles.count}>
          {count}
        </AppText>
      ) : null}
    </View>
  );
};
