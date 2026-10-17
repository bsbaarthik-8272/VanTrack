import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type ProfileMenuGlyphName, profileMenuGlyphs } from '../../../assets/profileMenuGlyphs';
import { AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

type ProfileMenuRowProps = {
  icon: ProfileMenuGlyphName;
  label: string;
  onPress?: () => void;
  trailing?: React.ReactNode;
  variant?: 'default' | 'service';
};

export const ProfileMenuRow = ({
  icon,
  label,
  onPress,
  trailing,
  variant = 'default',
}: ProfileMenuRowProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    row: {
      height: variant === 'service' ? 62 : 63,
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
    },
    label: {
      flex: 1,
      color: theme.colors.text.primary,
      fontWeight: '600',
    },
    leadingGlyph: {
      width: 20,
      color: theme.colors.text.heading,
      fontSize: 16,
      lineHeight: 20,
      textAlign: 'center',
    },
    trailing: {
      marginLeft: theme.spacing.sm,
    },
    chevron: {
      color: theme.colors.disabled,
      fontSize: 28,
      lineHeight: 28,
    },
  });

  const content = (
    <>
      <Text accessible={false} style={styles.leadingGlyph}>
        {profileMenuGlyphs[icon]}
      </Text>
      <AppText numberOfLines={1} style={styles.label}>
        {label}
      </AppText>
      <View style={styles.trailing}>
        {trailing ?? (
          <Text accessible={false} style={styles.chevron}>
            ›
          </Text>
        )}
      </View>
    </>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={`${label}. Unavailable`} style={styles.row}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.75 : 1 }]}
    >
      {content}
    </Pressable>
  );
};
