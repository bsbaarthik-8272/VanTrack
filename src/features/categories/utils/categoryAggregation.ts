import type { TransactionResponse } from '../../transactions/types';
import { CATEGORY_TAXONOMY } from '../constants/categoryTaxonomy';
import type {
  CategoryDefinition,
  CategoryFilter,
  CategorySummary,
  CategoryTransactionType,
} from '../types';

const FALLBACK_ICON_BACKGROUND = '#F1F5F9';

const normalizeCategory = (value: string): string => value.trim().toUpperCase();

const toTransactionType = (value: string): CategoryTransactionType =>
  value.trim().toUpperCase() === 'INCOME' ? 'INCOME' : 'EXPENSE';

const getTaxonomyByAlias = (taxonomy: readonly CategoryDefinition[]) => {
  const entries = taxonomy.flatMap((definition) => [
    [definition.id, definition] as const,
    ...(definition.aliases ?? []).map((alias) => [alias, definition] as const),
  ]);

  return new Map(entries.map(([key, definition]) => [normalizeCategory(key), definition]));
};

const isMoreRecent = (candidate?: string, current?: string) => {
  if (!candidate) {
    return false;
  }

  if (!current) {
    return true;
  }

  return new Date(candidate).getTime() > new Date(current).getTime();
};

const toFallbackDefinition = (
  category: string,
  transactionType: CategoryTransactionType,
): CategoryDefinition => ({
  id: normalizeCategory(category),
  name: category.trim() || 'Uncategorized',
  transactionType,
  iconBackground: FALLBACK_ICON_BACKGROUND,
});

/**
 * Derives all-time category counts and absolute amount totals from real,
 * authenticated-user transactions. Frequent categories are ranked by count,
 * then latest usage, then name; this is the approved temporary FE-021 rule.
 */
export const getCategorySummaries = (
  transactions: readonly TransactionResponse[],
  taxonomy: readonly CategoryDefinition[] = CATEGORY_TAXONOMY,
): CategorySummary[] => {
  const definitionsByAlias = getTaxonomyByAlias(taxonomy);
  const summaries = new Map<string, CategorySummary>(
    taxonomy.map((definition) => [
      definition.id,
      { ...definition, amount: 0, transactionCount: 0 },
    ]),
  );

  transactions.forEach((transaction) => {
    const transactionType = toTransactionType(transaction.transactionType);
    const definition =
      definitionsByAlias.get(normalizeCategory(transaction.category)) ??
      toFallbackDefinition(transaction.category, transactionType);
    const summaryKey = definition.id;
    const current = summaries.get(summaryKey) ?? {
      ...definition,
      amount: 0,
      transactionCount: 0,
    };

    summaries.set(summaryKey, {
      ...current,
      amount: current.amount + Math.abs(transaction.amount),
      transactionCount: current.transactionCount + 1,
      latestTransactionDate: isMoreRecent(
        transaction.transactionDate,
        current.latestTransactionDate,
      )
        ? transaction.transactionDate
        : current.latestTransactionDate,
    });
  });

  return [...summaries.values()].sort((first, second) => first.name.localeCompare(second.name));
};

export const filterCategorySummaries = (
  categories: readonly CategorySummary[],
  filter: CategoryFilter,
): CategorySummary[] =>
  filter === 'ALL'
    ? [...categories]
    : categories.filter((category) => category.transactionType === filter);

export const getFrequentlyUsedCategories = (
  categories: readonly CategorySummary[],
  limit = 3,
): CategorySummary[] =>
  categories
    .filter((category) => category.transactionCount > 0)
    .sort((first, second) => {
      if (first.transactionCount !== second.transactionCount) {
        return second.transactionCount - first.transactionCount;
      }

      const firstTime = first.latestTransactionDate
        ? new Date(first.latestTransactionDate).getTime()
        : 0;
      const secondTime = second.latestTransactionDate
        ? new Date(second.latestTransactionDate).getTime()
        : 0;

      if (firstTime !== secondTime) {
        return secondTime - firstTime;
      }

      return first.name.localeCompare(second.name);
    })
    .slice(0, limit);
