import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../../../shared/theme';

interface DashboardHeaderProps {
  name: string;
}

const getGreeting = (hour: number): string => {
  if (hour >= 5 && hour < 12) {
    return 'Good morning';
  }

  if (hour >= 12 && hour < 17) {
    return 'Good afternoon';
  }

  if (hour >= 17 && hour < 21) {
    return 'Good evening';
  }

  return 'Good night';
};

const getMonthYear = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
  }).format(date);
};

export const DashboardHeader = ({ name }: DashboardHeaderProps) => {
  const { theme } = useTheme();

  const currentDate = new Date();
  const greeting = getGreeting(currentDate.getHours());
  const monthYear = getMonthYear(currentDate);

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      gap: theme.spacing.xs,
    },

    /*
     * Header component 1:
     * Greeting + avatar
     *
     * Figma:
     * flex-direction: row
     * justify-content: space-between
     * align-items: center
     * height: 46px
     */
    greetingRow: {
      width: '100%',
      minHeight: theme.spacing.xxl + theme.spacing.xs + theme.spacing.xs,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },

    greeting: {
      flex: 1,
      ...theme.typography.display,
      fontWeight: '800',
      color: theme.colors.text.heading,
    },

    avatar: {
      width: theme.dimensions.dashboardAvatarSize,
      height: theme.dimensions.dashboardAvatarSize,
      borderRadius: theme.dimensions.dashboardAvatarSize / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.colors.surfaceMuted,
    },

    avatarText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.primary,
    },

    /*
     * Header component 2:
     * Month + year
     */
    monthYear: {
      ...theme.typography.bodySmall,
      color: theme.colors.text.secondary,
    },
  });

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="header"
      accessibilityLabel={`${greeting}, ${name}. ${monthYear}`}
    >
      <View style={styles.greetingRow}>
        <Text style={styles.greeting} numberOfLines={1}>
          {greeting}, {name}
        </Text>

        <View
          style={styles.avatar}
          accessible
          accessibilityRole="image"
          accessibilityLabel="Profile avatar"
        >
          <Text style={styles.avatarText}>S</Text>
        </View>
      </View>

      <Text style={styles.monthYear}>{monthYear}</Text>
    </View>
  );
};
