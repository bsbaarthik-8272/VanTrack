import type { ReactNode } from 'react';
import { Pressable, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { BackIcon } from '../../../assets/svg';
import { useTheme } from '../../theme';
import { AppText } from '../text';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  leftContent?: ReactNode;
  rightContent?: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppHeader = ({
  title,
  subtitle,
  onBackPress,
  backAccessibilityLabel = 'Go back',
  leftContent,
  rightContent,
  style,
  testID,
}: AppHeaderProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      minHeight: theme.dimensions.headerHeight,
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
    },

    left: {
      minWidth: theme.dimensions.iconSize,
      marginRight: theme.spacing.sm,
      alignItems: 'flex-start',
      justifyContent: 'center',
    },

    backButton: {
      width: theme.dimensions.iconSize + theme.spacing.md,
      height: theme.dimensions.iconSize + theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.md,
    },

    content: {
      flex: 1,
      justifyContent: 'center',
      minWidth: 0,
    },

    title: {
      color: theme.colors.text.heading,
    },

    subtitle: {
      marginTop: theme.spacing.xs,
      color: theme.colors.text.secondary,
    },

    right: {
      marginLeft: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });

  return (
    <View testID={testID} style={[styles.container, style]}>
      <View style={styles.left}>
        {onBackPress ? (
          <Pressable
            accessibilityLabel={backAccessibilityLabel}
            accessibilityRole="button"
            onPress={onBackPress}
            style={({ pressed }) => [
              styles.backButton,
              {
                opacity: pressed ? 0.6 : 1,
              },
            ]}
          >
            <BackIcon height={18} width={18} />
          </Pressable>
        ) : (
          leftContent
        )}
      </View>

      <View style={styles.content}>
        <AppText variant="heading2" numberOfLines={1} style={styles.title}>
          {title}
        </AppText>

        {subtitle ? (
          <AppText variant="bodySmall" numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {rightContent ? <View style={styles.right}>{rightContent}</View> : null}
    </View>
  );
};
