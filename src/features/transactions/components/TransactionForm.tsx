import { zodResolver } from '@hookform/resolvers/zod';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import UIDatePicker, {
  useDefaultStyles as useDatePickerDefaultStyles,
} from 'react-native-ui-datepicker';

import { AppButton, AppFormField, AppInput, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';
import { TRANSACTION_CATEGORY_OPTIONS } from '../filters';
import {
  type CreateTransactionFormSchema,
  createTransactionFormSchema,
  type EditTransactionFormSchema,
  editTransactionFormSchema,
} from '../validation';

export type TransactionFormMode = 'create' | 'edit';

export type TransactionFormValues = CreateTransactionFormSchema | EditTransactionFormSchema;

export type TransactionFormProps = {
  mode: TransactionFormMode;
  defaultValues?: Partial<TransactionFormValues>;
  onSubmit?: (values: TransactionFormValues) => void;
  submitting?: boolean;
  errorMessage?: string;
};

type SelectFieldProps = {
  label: string;
  value?: string;
  placeholder: string;
  error?: string;
  disabled?: boolean;
  accessibilityLabel: string;
  onPress?: () => void;
};

const SelectField = ({
  label,
  value,
  placeholder,
  error,
  disabled = false,
  accessibilityLabel,
  onPress,
}: SelectFieldProps) => {
  const { theme } = useTheme();

  const styles = createStyles(theme);

  return (
    <View style={styles.selectContainer}>
      <AppText variant="label" style={styles.fieldLabel}>
        {label}
      </AppText>

      <Pressable
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        accessibilityState={{
          disabled,
        }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.select,
          error && styles.selectError,
          disabled && styles.selectDisabled,
          pressed && !disabled && styles.selectPressed,
        ]}
      >
        <AppText
          variant="body"
          style={[styles.selectText, !value && styles.placeholderText]}
          numberOfLines={1}
        >
          {value || placeholder}
        </AppText>

        <AppText
          variant="body"
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={styles.chevron}
        >
          ›
        </AppText>
      </Pressable>

      {error ? (
        <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
};

type CategoryPillProps = {
  label: string;
  selected: boolean;
  disabled?: boolean;
  onPress: () => void;
};

const CategoryPill = ({ label, selected, disabled = false, onPress }: CategoryPillProps) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{
        disabled,
        selected,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.categoryPill,
        selected && styles.categoryPillSelected,
        disabled && styles.categoryPillDisabled,
        pressed && !disabled && styles.categoryPillPressed,
      ]}
    >
      <View style={[styles.categoryPillDot, selected && styles.categoryPillDotSelected]} />

      <AppText style={[styles.categoryPillLabel, selected && styles.categoryPillLabelSelected]}>
        {label}
      </AppText>
    </Pressable>
  );
};

type TransactionTypeSelectorProps = {
  value: 'EXPENSE' | 'INCOME';
  onChange: (value: 'EXPENSE' | 'INCOME') => void;
  disabled?: boolean;
  error?: string;
};

const TransactionTypeSelector = ({
  value,
  onChange,
  disabled = false,
  error,
}: TransactionTypeSelectorProps) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <View>
      <View style={styles.transactionTypeContainer}>
        <AppText style={styles.transactionTypeLabel}>Transaction Type</AppText>

        <View style={styles.transactionTypeOptions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Expense transaction type"
            accessibilityState={{
              selected: value === 'EXPENSE',
              disabled,
            }}
            disabled={disabled}
            onPress={() => onChange('EXPENSE')}
            style={[
              styles.transactionTypeOption,
              value === 'EXPENSE' && styles.transactionTypeOptionSelected,
              disabled && styles.transactionTypeOptionDisabled,
            ]}
          >
            <View
              style={[
                styles.transactionTypeOptionDot,
                value === 'EXPENSE' && styles.transactionTypeOptionDotSelected,
              ]}
            />

            <AppText
              style={[
                styles.transactionTypeOptionText,
                value === 'EXPENSE' && styles.transactionTypeOptionTextSelected,
              ]}
            >
              Expense
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Income transaction type"
            accessibilityState={{
              selected: value === 'INCOME',
              disabled,
            }}
            disabled={disabled}
            onPress={() => onChange('INCOME')}
            style={[
              styles.transactionTypeOption,
              value === 'INCOME' && styles.transactionTypeOptionSelected,
              disabled && styles.transactionTypeOptionDisabled,
            ]}
          >
            <View
              style={[
                styles.transactionTypeOptionDot,
                value === 'INCOME' && styles.transactionTypeOptionDotSelected,
              ]}
            />

            <AppText
              style={[
                styles.transactionTypeOptionText,
                value === 'INCOME' && styles.transactionTypeOptionTextSelected,
              ]}
            >
              Income
            </AppText>
          </Pressable>
        </View>
      </View>

      {error ? (
        <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
};

export const sanitizeAmountInput = (value: string): string => {
  const sanitized = value.replace(/[^0-9.]/g, '');

  const decimalIndex = sanitized.indexOf('.');

  if (decimalIndex === -1) {
    return sanitized;
  }

  const integerPart = sanitized.slice(0, decimalIndex);
  const decimalPart = sanitized
    .slice(decimalIndex + 1)
    .replace(/\./g, '')
    .slice(0, 2);

  return `${integerPart}.${decimalPart}`;
};

const formatTransactionDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

const formatTransactionDateLabel = (value?: string): string => {
  if (!value) {
    return '';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
};

export const TransactionForm = ({
  mode,
  defaultValues,
  onSubmit,
  submitting = false,
  errorMessage,
}: TransactionFormProps) => {
  const { theme } = useTheme();

  const isCreateMode = mode === 'create';

  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [datePickerDraft, setDatePickerDraft] = useState(new Date());
  const validationSchema = isCreateMode ? createTransactionFormSchema : editTransactionFormSchema;
  const [showMoreCategories, setShowMoreCategories] = useState(false);
  const defaultCategory =
    TRANSACTION_CATEGORY_OPTIONS.find((option) => option.value !== '')?.value ?? '';
  const defaultDatePickerStyles = useDatePickerDefaultStyles('light');
  const datePickerStyles = {
    ...defaultDatePickerStyles,
    day_label: { color: theme.colors.text.primary },
    month_label: { color: theme.colors.text.primary },
    year_label: { color: theme.colors.text.primary },
    month_selector_label: { color: theme.colors.text.heading, fontWeight: '600' as const },
    year_selector_label: { color: theme.colors.text.heading, fontWeight: '600' as const },
    time_selector_label: { color: theme.colors.text.heading, fontWeight: '600' as const },
    time_label: { color: theme.colors.text.heading, fontWeight: '600' as const },
    time_selected_indicator: { backgroundColor: theme.colors.surfaceMuted },
    weekday_label: { color: theme.colors.text.secondary },
    selected: { backgroundColor: theme.colors.primary, borderRadius: theme.radius.md },
    selected_label: { color: theme.colors.text.inverse },
    today: {
      backgroundColor: theme.colors.surfaceMuted,
      borderColor: theme.colors.primary,
      borderWidth: 1,
      borderRadius: theme.radius.md,
    },
    today_label: { color: theme.colors.primary, fontWeight: '600' as const },
    outside_label: { color: theme.colors.text.secondary },
    disabled_label: { color: theme.colors.text.secondary, opacity: 0.4 },
    selected_month: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    selected_month_label: { color: theme.colors.text.inverse },
    selected_year: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    selected_year_label: { color: theme.colors.text.inverse },
  };

  const form = useForm<CreateTransactionFormSchema | EditTransactionFormSchema>({
    resolver: zodResolver(validationSchema),
    defaultValues: {
      amount: '',
      merchant: '',
      transactionType: 'EXPENSE',
      transactionDate: '',
      ...defaultValues,
      category: defaultValues?.category || defaultCategory,
      ...(isCreateMode ? { source: 'MANUAL' } : {}),
    } as CreateTransactionFormSchema | EditTransactionFormSchema,
    mode: 'onTouched',
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = form;

  const submitForm = (values: CreateTransactionFormSchema | EditTransactionFormSchema) => {
    onSubmit?.(values);
  };

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          {errorMessage ? (
            <AppText variant="body" accessibilityRole="alert" style={styles.formError}>
              {errorMessage}
            </AppText>
          ) : null}

          <AppFormField>
            <Controller
              control={control}
              name="transactionType"
              render={({ field: { onChange, value } }) => (
                <TransactionTypeSelector
                  value={value}
                  onChange={onChange}
                  disabled={submitting}
                  error={errors.transactionType?.message}
                />
              )}
            />
          </AppFormField>

          {/* Your existing Amount field starts here */}

          <AppFormField>
            <Controller
              control={control}
              name="amount"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.amountCard}>
                  <AppText variant="sectionLabel" style={styles.amountLabel}>
                    Amount
                  </AppText>

                  <View style={styles.amountInputContainer}>
                    <AppText style={styles.currencySymbol}>₹</AppText>

                    <AppInput
                      value={value}
                      onChangeText={(text) => {
                        onChange(sanitizeAmountInput(text));
                      }}
                      onBlur={onBlur}
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      inputMode="decimal"
                      autoCapitalize="none"
                      autoCorrect={false}
                      editable={!submitting}
                      error={undefined}
                      accessibilityLabel="Transaction amount"
                      containerStyle={styles.amountInputWrapper}
                      inputStyle={styles.amountInput}
                    />
                  </View>
                </View>
              )}
            />
          </AppFormField>

          <AppFormField>
            <Controller
              control={control}
              name="merchant"
              render={({ field: { onChange, onBlur, value } }) => (
                <View style={styles.merchantCard}>
                  <AppText variant="sectionLabel" style={styles.amountLabel}>
                    Merchant
                  </AppText>

                  <AppInput
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Swiggy / Uber / Amazon"
                    keyboardType="default"
                    autoCapitalize="sentences"
                    autoCorrect
                    editable={!submitting}
                    error={errors.merchant?.message}
                    accessibilityLabel="Merchant"
                    containerStyle={styles.merchantInputWrapper}
                    inputStyle={styles.merchantInput}
                  />
                </View>
              )}
            />
          </AppFormField>

          <AppFormField>
            <Controller
              control={control}
              name="category"
              render={({ field: { onChange, value } }) => {
                const categoryOptions = TRANSACTION_CATEGORY_OPTIONS.filter(
                  (option) => option.value !== '',
                );

                const quickCategories = categoryOptions.slice(0, 2);
                const moreCategories = categoryOptions.slice(2);

                return (
                  <View style={styles.categoryCard}>
                    <AppText variant="sectionLabel" style={styles.categoryTitle}>
                      Category
                    </AppText>

                    {/* First row: 2 recent categories + More */}
                    <View style={styles.categoryGrid}>
                      {quickCategories.map((option) => (
                        <CategoryPill
                          key={option.value}
                          label={option.label}
                          selected={value === option.value}
                          disabled={submitting}
                          onPress={() => {
                            if (!submitting) {
                              onChange(option.value);
                            }
                          }}
                        />
                      ))}

                      <CategoryPill
                        label={showMoreCategories ? 'Less' : 'More'}
                        selected={false}
                        disabled={submitting}
                        onPress={() => {
                          if (!submitting) {
                            setShowMoreCategories((previous) => !previous);
                          }
                        }}
                      />

                      {/* Remaining categories */}
                      {showMoreCategories &&
                        moreCategories.map((option) => (
                          <CategoryPill
                            key={option.value}
                            label={option.label}
                            selected={value === option.value}
                            disabled={submitting}
                            onPress={() => {
                              if (!submitting) {
                                onChange(option.value);
                              }
                            }}
                          />
                        ))}
                    </View>

                    {errors.category?.message ? (
                      <AppText variant="caption" accessibilityRole="alert" style={styles.error}>
                        {errors.category.message}
                      </AppText>
                    ) : null}
                  </View>
                );
              }}
            />
          </AppFormField>

          <AppFormField>
            <Controller
              control={control}
              name="transactionDate"
              render={({ field: { onChange, value } }) => {
                const selectedDate = value ? new Date(value) : new Date();

                return (
                  <View style={styles.dateCard}>
                    <SelectField
                      label="Transaction Date"
                      value={formatTransactionDateLabel(
                        isDatePickerOpen ? formatTransactionDate(datePickerDraft) : value,
                      )}
                      placeholder="Select date"
                      error={errors.transactionDate?.message}
                      disabled={submitting}
                      accessibilityLabel="Transaction date"
                      onPress={() => {
                        if (!submitting) {
                          if (isDatePickerOpen) {
                            setIsDatePickerOpen(false);
                          } else {
                            setDatePickerDraft(selectedDate);
                            setIsDatePickerOpen(true);
                          }
                        }
                      }}
                    />

                    {isDatePickerOpen && !submitting ? (
                      <View style={styles.datePickerContainer}>
                        <UIDatePicker
                          mode="single"
                          date={datePickerDraft}
                          timePicker
                          use12Hours
                          maxDate={new Date()}
                          style={styles.datePickerCalendar}
                          styles={datePickerStyles}
                          onChange={({ date }) => {
                            if (date) {
                              setDatePickerDraft(dayjs(date).toDate());
                            }
                          }}
                        />

                        <View style={styles.datePickerActions}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Cancel date and time"
                            onPress={() => setIsDatePickerOpen(false)}
                            style={styles.datePickerActionButton}
                          >
                            <AppText style={styles.datePickerCancelText}>Cancel</AppText>
                          </Pressable>

                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Save date and time"
                            onPress={() => {
                              const now = new Date();
                              const confirmedDate = datePickerDraft > now ? now : datePickerDraft;

                              onChange(formatTransactionDate(confirmedDate));
                              setIsDatePickerOpen(false);
                            }}
                            style={styles.datePickerActionButton}
                          >
                            <AppText style={styles.datePickerDoneText}>Done</AppText>
                          </Pressable>
                        </View>
                      </View>
                    ) : null}
                  </View>
                );
              }}
            />
          </AppFormField>
        </View>
      </ScrollView>

      <View style={styles.submitFooter}>
        <AppButton
          variant="primary"
          loading={submitting}
          disabled={submitting}
          accessibilityLabel={isCreateMode ? 'Add transaction' : 'Save transaction changes'}
          onPress={handleSubmit(submitForm)}
        >
          {isCreateMode ? 'Add Transaction' : 'Save Changes'}
        </AppButton>
      </View>
    </View>
  );
};

const createStyles = (theme: ReturnType<typeof useTheme>['theme']) =>
  StyleSheet.create({
    container: {
      flex: 1,
    },

    scrollView: {
      flex: 1,
    },

    content: {
      flexGrow: 1,
      padding: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
    },

    form: {
      width: '100%',
    },

    transactionTypeContainer: {
      width: '100%',
      height: 112,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: 20,
    },

    transactionTypeLabel: {
      ...theme.typography.sectionLabel,
      color: theme.colors.text.pageTitle,
      fontWeight: '600',
      marginBottom: 10,
    },

    transactionTypeOptions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },

    transactionTypeOption: {
      width: 108,
      height: 40,
      paddingHorizontal: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.full,
    },

    transactionTypeOptionSelected: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },

    transactionTypeOptionDisabled: {
      opacity: 0.6,
    },

    categoryPill: {
      flexBasis: '31%',
      flexGrow: 0,
      flexShrink: 0,
      height: 40,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderRadius: theme.radius.full,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
    },

    categoryPillSelected: {
      borderColor: theme.colors.primary,
      backgroundColor: theme.colors.primary,
    },

    categoryPillDisabled: {
      opacity: 0.6,
    },

    categoryPillPressed: {
      opacity: 0.8,
    },

    categoryPillDot: {
      width: 10,
      height: 10,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.disabled,
    },

    categoryPillDotSelected: {
      backgroundColor: theme.colors.surface,
    },

    categoryPillLabel: {
      ...theme.typography.caption,
      color: theme.colors.text.heading,
      fontWeight: '600',
      lineHeight: 15,
    },

    categoryPillLabelSelected: {
      color: theme.colors.text.inverse,
    },

    transactionTypeOptionDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: theme.colors.disabled,
    },

    transactionTypeOptionDotSelected: {
      backgroundColor: theme.colors.text.inverse,
    },

    transactionTypeOptionText: {
      fontSize: 12,
      fontWeight: '600',
      lineHeight: 15,
      color: theme.colors.text.heading,
    },

    transactionTypeOptionTextSelected: {
      color: theme.colors.text.inverse,
    },

    amountCard: {
      width: '100%',
      height: 126,
      padding: theme.spacing.md,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      gap: 10,
    },

    merchantCard: {
      width: '100%',
      height: 100,
      padding: 12,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      gap: theme.spacing.sm,
    },

    dateCard: {
      width: '100%',
      minHeight: 100,
      padding: 12,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      gap: theme.spacing.sm,
    },

    categoryGrid: {
      width: '100%',
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-start',
      columnGap: theme.spacing.sm,
      rowGap: theme.spacing.sm,
    },

    amountLabel: {
      ...theme.typography.sectionLabel,
      color: theme.colors.text.pageTitle,
      fontWeight: '600',
    },

    amountInputContainer: {
      width: '100%',
      height: 68,
      position: 'relative',
    },

    amountInputWrapper: {
      width: '100%',
      height: 68,
    },

    merchantInputWrapper: {
      width: '100%',
      height: theme.dimensions.inputHeight,
    },

    amountInput: {
      height: 68,
      minHeight: 68,
      paddingLeft: 52,
      paddingRight: theme.spacing.md,
      paddingVertical: 16,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.xl,
      backgroundColor: theme.colors.surface,
      color: theme.colors.text.pageSubtitle,
      fontSize: 30,
      fontWeight: '700',
      lineHeight: 36,
    },

    currencySymbol: {
      position: 'absolute',
      left: theme.spacing.md,
      top: 17,
      zIndex: 1,
      color: theme.colors.primary,
      fontSize: 28,
      fontWeight: '700',
      lineHeight: 34,
    },

    merchantInput: {
      minHeight: 48,
      height: 48,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: 0,
      borderRadius: 14,
      borderColor: theme.colors.border.subtle,
      fontSize: 15,
      fontWeight: '400',
      lineHeight: 18,
      color: theme.colors.text.pageTitle,
    },

    categoryCard: {
      width: '100%',
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border.default,
      borderRadius: theme.radius.card,
      backgroundColor: theme.colors.surface,
      gap: theme.spacing.sm,
    },

    categoryTitle: {
      color: theme.colors.text.heading,
    },

    selectContainer: {
      width: '100%',
    },

    fieldLabel: {
      marginBottom: theme.spacing.xs,
      color: theme.colors.text.primary,
    },

    select: {
      minHeight: theme.dimensions.inputHeight,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.sm,
      borderWidth: 1,
      borderRadius: theme.radius.md,
      borderColor: theme.colors.border.default,
      backgroundColor: theme.colors.surface,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },

    selectError: {
      borderColor: theme.colors.status.error,
    },

    selectDisabled: {
      backgroundColor: theme.colors.background,
      opacity: 0.6,
    },

    selectPressed: {
      opacity: 0.8,
    },

    selectText: {
      flex: 1,
      color: theme.colors.text.primary,
    },

    placeholderText: {
      color: theme.colors.text.secondary,
    },

    chevron: {
      marginLeft: theme.spacing.sm,
      color: theme.colors.text.secondary,
      fontSize: 24,
      lineHeight: 24,
    },

    error: {
      marginTop: theme.spacing.xs,
      color: theme.colors.status.error,
    },

    submitFooter: {
      paddingHorizontal: theme.spacing.md,
      paddingTop: theme.spacing.sm,
      paddingBottom: theme.spacing.md,
    },

    datePickerContainer: {
      width: '100%',
      marginTop: theme.spacing.sm,
      padding: theme.spacing.sm,
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      backgroundColor: theme.colors.surface,
    },

    datePickerActions: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.xs,
    },

    datePickerActionButton: {
      minWidth: 72,
      minHeight: 44,
      paddingHorizontal: theme.spacing.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },

    datePickerCancelText: {
      color: theme.colors.text.secondary,
      fontSize: 15,
    },

    datePickerDoneText: {
      color: theme.colors.primary,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'right',
    },

    datePickerCalendar: {
      width: '100%',
      backgroundColor: theme.colors.surface,
    },

    formError: {
      marginBottom: theme.spacing.md,
      color: theme.colors.status.error,
    },
  });
