import type { StyleProp, TextStyle } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import { useTheme } from '../../theme';

const materialIconNames = {
  add: 'add',
  arrowLeft: 'arrow-back',
  arrowUpRight: 'north-east',
  category: 'category',
  chevronRight: 'chevron-right',
  chevronLeft: 'chevron-left',
  close: 'close',
  help: 'help-outline',
  info: 'info-outline',
  lock: 'lock-outline',
  mail: 'mail-outline',
  notifications: 'notifications-none',
  person: 'person-outline',
  receipt: 'receipt-long',
  search: 'search',
  settings: 'settings',
  sms: 'sms',
  tune: 'tune',
} as const;

export type AppIconName = keyof typeof materialIconNames;

export interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export const AppIcon = ({ name, size, color, style, accessibilityLabel }: AppIconProps) => {
  const { theme } = useTheme();

  return (
    <MaterialIcons
      accessible={Boolean(accessibilityLabel)}
      accessibilityElementsHidden={!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : 'none'}
      color={color ?? theme.colors.text.primary}
      name={materialIconNames[name]}
      size={size ?? theme.dimensions.iconSize}
      style={style}
    />
  );
};
