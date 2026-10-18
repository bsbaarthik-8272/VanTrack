export type CategoryFilter = 'ALL' | 'EXPENSE' | 'INCOME';

export type CategoryTransactionType = Exclude<CategoryFilter, 'ALL'>;

export type CategoryIconName =
  | 'bills'
  | 'entertainment'
  | 'fitness'
  | 'food'
  | 'groceries'
  | 'health'
  | 'home'
  | 'insurance'
  | 'salary'
  | 'shopping'
  | 'travel'
  | 'utility';

export type CategoryDefinition = {
  id: string;
  name: string;
  transactionType: CategoryTransactionType;
  icon?: CategoryIconName;
  iconBackground: string;
  aliases?: readonly string[];
};

export type CategorySummary = CategoryDefinition & {
  amount: number;
  transactionCount: number;
  latestTransactionDate?: string;
};
