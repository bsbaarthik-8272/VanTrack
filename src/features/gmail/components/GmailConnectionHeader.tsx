import { Pressable, StyleSheet, View } from 'react-native';

import { BackIcon } from '../../../assets/svg';
import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type GmailConnectionHeaderProps = {
  onBackPress: () => void;
};

/** Feature-specific 64px header matching the approved Gmail frame. */
export const GmailConnectionHeader = ({ onBackPress }: GmailConnectionHeaderProps) => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    container: {
      minHeight: theme.dimensions.tabBarHeight,
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
    },
    backButton: {
      width: theme.dimensions.headerNavigationButtonSize,
      height: theme.dimensions.headerNavigationButtonSize,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.headerButton,
      backgroundColor: theme.colors.surface,
      ...theme.shadows.header,
    },
    content: {
      flex: 1,
      minWidth: 0,
      marginLeft: theme.spacing.md + theme.spacing.xs / 2,
      justifyContent: 'center',
    },
    title: {
      ...theme.typography.pageTitle,
      color: theme.colors.text.heading,
    },
    subtitle: {
      // No existing 15px/18px body token matches the supplied design exactly.
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 18,
      marginTop: theme.spacing.xs,
      color: theme.colors.text.secondary,
    },
  });

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Return to profile"
        accessibilityRole="button"
        onPress={onBackPress}
        style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.6 : 1 }]}
      >
        <BackIcon height={22} width={22} />
      </Pressable>
      <View style={styles.content}>
        <AppText numberOfLines={1} style={styles.title}>
          Gmail Connection
        </AppText>
        <AppText numberOfLines={1} style={styles.subtitle}>
          Import your transactions automatically
        </AppText>
      </View>
    </View>
  );
};
