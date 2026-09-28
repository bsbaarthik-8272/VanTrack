import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { AppIcon } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

export type TransactionFilterSheetOption = {
  label: string;
  value: string;
};

export interface TransactionFilterSheetProps {
  visible: boolean;
  title: string;
  options: ReadonlyArray<TransactionFilterSheetOption>;
  selectedValue?: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const TransactionFilterSheet = ({
  visible,
  title,
  options,
  selectedValue,
  onSelect,
  onClose,
}: TransactionFilterSheetProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  const handleSelect = (value: string) => {
    onSelect(value);
    onClose();
  };

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay} accessibilityViewIsModal>
        <Pressable
          testID="transaction-filter-sheet-backdrop"
          accessibilityRole="button"
          accessibilityLabel="Close filter sheet"
          style={styles.backdrop}
          onPress={onClose}
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={styles.closeButton}
            >
              <AppIcon name="close" size={theme.dimensions.iconSize} accessibilityLabel="Close" />
            </TouchableOpacity>
          </View>

          <View style={styles.optionsContainer}>
            {options.map((option) => {
              const isSelected = option.value === selectedValue;

              return (
                <TouchableOpacity
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: isSelected,
                  }}
                  onPress={() => handleSelect(option.value)}
                  style={[styles.option, isSelected && styles.selectedOption]}
                >
                  <Text style={[styles.optionText, isSelected && styles.selectedOptionText]}>
                    {option.label}
                  </Text>

                  {isSelected ? (
                    <View style={styles.selectedIndicator}>
                      <View style={styles.selectedIndicatorInner} />
                    </View>
                  ) : (
                    <View style={styles.unselectedIndicator} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },

    backdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.colors.overlay,
    },

    sheet: {
      width: '100%',
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.lg,
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.radius.xl,
      borderTopRightRadius: theme.radius.xl,
      ...theme.shadows.lg,
    },

    handle: {
      alignSelf: 'center',
      width: theme.spacing.xl,
      height: theme.spacing.xs,
      marginBottom: theme.spacing.md,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.border.subtle,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },

    title: {
      ...theme.typography.heading3,
      color: theme.colors.text.heading,
    },

    closeButton: {
      width: theme.dimensions.iconSize + theme.spacing.sm,
      height: theme.dimensions.iconSize + theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.surfaceMuted,
    },

    optionsContainer: {
      gap: theme.spacing.xs,
    },

    option: {
      minHeight: theme.dimensions.inputHeight,
      paddingHorizontal: theme.spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: theme.radius.lg,
      backgroundColor: theme.colors.surface,
    },

    selectedOption: {
      backgroundColor: theme.colors.surfaceMuted,
    },

    optionText: {
      ...theme.typography.bodyMedium,
      color: theme.colors.text.primary,
    },

    selectedOptionText: {
      color: theme.colors.primary,
      fontWeight: '600',
    },

    selectedIndicator: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.colors.primary,
      borderRadius: theme.radius.full,
    },

    selectedIndicatorInner: {
      width: theme.spacing.sm,
      height: theme.spacing.sm,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primary,
    },

    unselectedIndicator: {
      width: theme.spacing.md,
      height: theme.spacing.md,
      borderWidth: 2,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.full,
    },
  });
