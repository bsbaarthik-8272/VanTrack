import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';

import { useTheme } from '../../../shared/theme';

type TransactionSearchBarProps = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  value: string;
  onChangeText: (value: string) => void;
};

export const TransactionSearchBar = ({
  value,
  onChangeText,
  placeholder = 'Search merchants...',
  ...textInputProps
}: TransactionSearchBarProps) => {
  const { theme } = useTheme();

  const styles = StyleSheet.create({
    container: {
      width: '100%',
      height: theme.dimensions.searchHeight,
      paddingHorizontal: theme.spacing.md,
      justifyContent: 'center',
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
    },

    input: {
      width: '100%',
      ...theme.typography.bodySmall,
      color: theme.colors.text.primary,
      padding: 0,
      margin: 0,
    },
  });

  return (
    <View style={styles.container}>
      <TextInput
        {...textInputProps}
        testID="transaction-search-input"
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.colors.text.secondary}
        style={styles.input}
        accessibilityLabel="Search transactions"
        accessibilityHint="Search transactions by merchant"
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
    </View>
  );
};
