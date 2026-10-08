import { TRANSACTION_CATEGORY_OPTIONS } from '../filters/categories';

export const formatTransactionMerchant = (merchant: string): string => {
  const trimmedMerchant = merchant.trim();

  if (!trimmedMerchant || trimmedMerchant !== trimmedMerchant.toUpperCase()) {
    return merchant;
  }

  return `${trimmedMerchant.charAt(0)}${trimmedMerchant.slice(1).toLowerCase()}`;
};

export const formatTransactionCategory = (category: string): string => {
  const normalizedCategory = category.trim().toLowerCase();
  const knownCategory = TRANSACTION_CATEGORY_OPTIONS.find(
    (option) => option.value.toLowerCase() === normalizedCategory,
  );

  if (knownCategory) {
    return knownCategory.label;
  }

  return normalizedCategory
    ? `${normalizedCategory.charAt(0).toUpperCase()}${normalizedCategory.slice(1)}`
    : category;
};
