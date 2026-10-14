import { Pressable, StyleSheet, View } from 'react-native';

import { BackIcon } from '../../../assets/svg';
import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type TransactionsHeaderProps = {
  title?: string;
  subtitle?: string;
  onBackPress?: () => void;
  headerAccessibilityLabel?: string;
  backAccessibilityLabel?: string;
};

export const TransactionsHeader = ({
  title = 'Transactions',
  subtitle = 'Manage your expenses with fast search and filters',
  onBackPress,
  headerAccessibilityLabel = 'Transactions',
  backAccessibilityLabel = 'Go back',
}: TransactionsHeaderProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      height: 80,
      flexDirection: 'row',
      alignItems: 'center',
    },

    backButton: {
      width: 46,
      height: 46,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderRadius: 14,
      ...theme.shadows.sm,
    },

    content: {
      flex: 1,
      marginLeft: 18,
      justifyContent: 'center',
      minWidth: 0,
    },

    title: {
      ...theme.typography.display,
      color: theme.colors.text.heading,
      fontWeight: '800',
      lineHeight: 39,
    },

    subtitle: {
      ...theme.typography.caption,
      color: theme.colors.text.secondary,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 16,
      marginTop: theme.spacing.xs,
    },
  });

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="header"
      accessibilityLabel={headerAccessibilityLabel}
    >
      <Pressable
        style={({ pressed }) => [styles.backButton, pressed && { opacity: 0.7 }]}
        onPress={onBackPress}
        accessibilityRole="button"
        accessibilityLabel={backAccessibilityLabel}
        accessibilityHint="Returns to the previous screen"
      >
        <BackIcon width={22} height={18} />
      </Pressable>

      <View style={styles.content}>
        <AppText style={styles.title} numberOfLines={1}>
          {title}
        </AppText>

        <AppText style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </AppText>
      </View>
    </View>
  );
};
