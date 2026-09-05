import {
  Modal,
  type ModalProps,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { useTheme } from '../../theme';
import { AppText } from '../text';

export interface AppModalProps extends Omit<ModalProps, 'children'> {
  visible: boolean;
  title?: string;
  children: React.ReactNode;
  onClose?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const AppModal = ({
  visible,
  title,
  children,
  onClose,
  style,
  testID,
  ...props
}: AppModalProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: theme.colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: theme.spacing.md,
    },

    card: {
      width: '100%',
      maxWidth: 480,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.radius.lg,
      padding: theme.spacing.lg,
      ...theme.shadows.md,
    },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: theme.spacing.md,
    },

    title: {
      flex: 1,
      color: theme.colors.text.heading,
    },

    closeButton: {
      minWidth: theme.dimensions.iconSize,
      minHeight: theme.dimensions.iconSize,
      marginLeft: theme.spacing.sm,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.md,
    },

    closeText: {
      color: theme.colors.text.secondary,
    },
  });

  return (
    <Modal
      {...props}
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      accessibilityViewIsModal
    >
      <View testID={testID} style={styles.overlay}>
        <View style={[styles.card, style]} accessibilityRole="none">
          {title || onClose ? (
            <View style={styles.header}>
              {title ? (
                <AppText variant="heading3" style={styles.title}>
                  {title}
                </AppText>
              ) : (
                <View style={styles.title} />
              )}

              {onClose ? (
                <Pressable
                  accessibilityLabel="Close"
                  accessibilityRole="button"
                  onPress={onClose}
                  style={({ pressed }) => [
                    styles.closeButton,
                    {
                      opacity: pressed ? 0.6 : 1,
                    },
                  ]}
                >
                  <AppText
                    variant="heading2"
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                    style={styles.closeText}
                  >
                    ×
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          {children}
        </View>
      </View>
    </Modal>
  );
};
