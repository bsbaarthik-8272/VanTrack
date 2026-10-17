import { StyleSheet, View } from 'react-native';

import { AppCard, type AppIconName, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { ProfileMenuRow } from './ProfileMenuRow';

export type ProfileMenuItem = {
  icon: AppIconName;
  label: string;
  onPress?: () => void;
};

type ProfileMenuSectionProps = {
  title: string;
  items: ProfileMenuItem[];
};

export const ProfileMenuSection = ({ title, items }: ProfileMenuSectionProps) => {
  const { theme } = useTheme();
  const isThreeItemSection = items.length === 3;
  const isFourItemSection = items.length === 4;
  const styles = StyleSheet.create({
    card: {
      ...(isThreeItemSection ? { height: 304 } : undefined),
      ...(isFourItemSection ? { height: 369 } : undefined),
      gap: isFourItemSection ? theme.spacing.cardInset : theme.radius.card,
      paddingHorizontal: theme.spacing.sectionInset,
      paddingVertical: isFourItemSection ? theme.spacing.md : theme.spacing.sectionInset,
      borderRadius: theme.radius.xxl,
      ...theme.shadows.header,
    },
    title: {
      color: theme.colors.text.heading,
    },
    rows: {
      gap: isFourItemSection ? theme.spacing.cardInset : theme.radius.lg,
    },
  });

  return (
    <AppCard style={styles.card}>
      <AppText accessibilityRole="header" variant="heading2" style={styles.title}>
        {title}
      </AppText>
      <View style={styles.rows}>
        {items.map((item) => (
          <ProfileMenuRow key={item.label} {...item} />
        ))}
      </View>
    </AppCard>
  );
};
