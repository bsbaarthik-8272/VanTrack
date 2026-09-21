import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  AnalyticsIcon,
  HomeIcon,
  ProfileIcon,
  ReportsIcon,
  TransactionsIcon,
} from '../../../assets/svg';
import { AppText } from '../../../shared/components';
import { useTheme } from '../../theme';

type BottomBarItem = {
  label: string;
  icon: typeof HomeIcon;
};

const getBottomBarItem = (routeName: string): BottomBarItem | undefined => {
  switch (routeName) {
    case 'Dashboard':
    case 'Home':
      return {
        label: 'Home',
        icon: HomeIcon,
      };

    case 'Transactions':
      return {
        label: 'Transactions',
        icon: TransactionsIcon,
      };

    case 'Analytics':
      return {
        label: 'Analytics',
        icon: AnalyticsIcon,
      };

    case 'Reports':
      return {
        label: 'Reports',
        icon: ReportsIcon,
      };

    case 'Profile':
      return {
        label: 'Profile',
        icon: ProfileIcon,
      };

    default:
      return undefined;
  }
};

export const AppBottomBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',

      paddingVertical: theme.spacing.sm,
      paddingHorizontal: theme.spacing.xs,

      width: '100%',
      minHeight: 62,

      backgroundColor: theme.colors.background,

      borderRadius: theme.radius.xl,

      shadowColor: '#0F1729',
      shadowOffset: {
        width: 0,
        height: -4,
      },
      shadowOpacity: 0.08,
      shadowRadius: 24,

      elevation: 8,
    },

    item: {
      flex: 1,

      height: 38,

      alignItems: 'center',
      justifyContent: 'center',

      gap: theme.spacing.xs,
    },

    iconContainer: {
      width: 22,
      height: 22,

      alignItems: 'center',
      justifyContent: 'center',
    },

    label: {
      ...theme.typography.caption,

      fontWeight: '700',
      textAlign: 'center',
    },
  });

  return (
    <View style={styles.container}>
      {state.routes.map((route, index) => {
        const item = getBottomBarItem(route.name);

        if (!item) {
          return null;
        }

        const isFocused = state.index === index;

        const { options } = descriptors[route.key];

        const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : item.label;

        const color = isFocused ? theme.colors.primary : theme.colors.text.secondary;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const onLongPress = () => {
          navigation.emit({
            type: 'tabLongPress',
            target: route.key,
          });
        };

        const Icon = item.icon;

        return (
          <Pressable
            key={route.key}
            style={styles.item}
            onPress={onPress}
            onLongPress={onLongPress}
            accessibilityRole="tab"
            accessibilityState={{
              selected: isFocused,
            }}
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            testID={options.tabBarButtonTestID}
          >
            <View style={styles.iconContainer}>
              <Icon width={22} height={22} color={color} />
            </View>

            <AppText
              style={[
                styles.label,
                {
                  color,
                },
              ]}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
};
