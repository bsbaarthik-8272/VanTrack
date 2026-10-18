import type { ComponentType } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  BillsIcon,
  EntertainmentIcon,
  FitnessIcon,
  FoodIcon,
  GroceriesIcon,
  HealthIcon,
  HomeTransactionIcon,
  InsuranceIcon,
  ShoppingIcon,
  TravelIcon,
  UtilityIcon,
} from '../../../assets/svg';
import type { CategoryIconName } from '../types';

type SvgIcon = ComponentType<{ width: number; height: number }>;

const categoryIcons: Partial<Record<CategoryIconName, SvgIcon>> = {
  bills: BillsIcon,
  entertainment: EntertainmentIcon,
  fitness: FitnessIcon,
  food: FoodIcon,
  groceries: GroceriesIcon,
  health: HealthIcon,
  home: HomeTransactionIcon,
  insurance: InsuranceIcon,
  shopping: ShoppingIcon,
  travel: TravelIcon,
  utility: UtilityIcon,
};

const fallbackIcons: Partial<Record<CategoryIconName, string>> = {
  salary: '💼',
};

const fallbackIconsByLabel: Record<string, string> = {
  Education: '🎓',
  EMI: '💳',
  Gifts: '🎁',
  Investments: '📈',
  Others: '📦',
  Recharge: '📱',
};

type CategoryIconTileProps = {
  icon?: CategoryIconName;
  backgroundColor: string;
  label: string;
  size?: number;
  iconSize?: number;
  borderRadius?: number;
};

export const CategoryIconTile = ({
  icon,
  backgroundColor,
  label,
  size = 62,
  iconSize = 32,
  borderRadius = 18,
}: CategoryIconTileProps) => {
  const Icon = icon ? categoryIcons[icon] : undefined;

  return (
    <View
      accessibilityLabel={`${label} category icon`}
      accessibilityRole="image"
      style={[styles.tile, { backgroundColor, width: size, height: size, borderRadius }]}
    >
      {Icon ? (
        <Icon width={iconSize} height={iconSize} />
      ) : (
        <Text style={[styles.fallbackIcon, { fontSize: iconSize }]}>
          {(icon ? fallbackIcons[icon] : undefined) ?? fallbackIconsByLabel[label] ?? '📦'}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackIcon: { includeFontPadding: false },
});
