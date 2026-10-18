import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { CategoriesScreen } from '../CategoriesScreen';

const mockCategoriesQuery = jest.fn();
const mockRefetch = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack }),
}));

jest.mock('../../hooks', () => ({ useCategoriesQuery: () => mockCategoriesQuery() }));

jest.mock('../../../profile/hooks', () => ({
  useProfile: () => ({ data: { currency: 'INR' } }),
}));

jest.mock('../../components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    CategoryTypeFilter: ({
      value,
      onChange,
    }: {
      value: string;
      onChange: (value: 'EXPENSE') => void;
    }) => (
      <View>
        <Text testID="selected-filter">{value}</Text>
        <Button title="Expense" onPress={() => onChange('EXPENSE')} />
      </View>
    ),
    FrequentlyUsedSection: ({ categories }: { categories: { id: string }[] }) => (
      <Text testID="frequent-categories">
        {categories.map((category) => category.id).join(',')}
      </Text>
    ),
    AllCategoriesSection: ({ categories }: { categories: { id: string }[] }) => (
      <Text testID="all-categories">{categories.map((category) => category.id).join(',')}</Text>
    ),
  };
});

jest.mock('../../../../shared/components', () => {
  const { Button, Text, View } = require('react-native');

  return {
    AppScreen: ({ children }: { children: React.ReactNode }) => <View>{children}</View>,
    AppHeader: ({ onBackPress, title }: { onBackPress: () => void; title: string }) => (
      <View>
        <Text>{title}</Text>
        <Button title="Back" onPress={onBackPress} />
      </View>
    ),
    AppLoader: ({ message }: { message: string }) => (
      <Text testID="categories-loader">{message}</Text>
    ),
    AppErrorState: ({ onRetry, title }: { onRetry: () => void; title: string }) => (
      <View>
        <Text>{title}</Text>
        <Button title="Retry" onPress={onRetry} />
      </View>
    ),
  };
});

jest.mock('../../../../shared/errors', () => ({
  handleAppError: () => ({ userFacing: { message: 'Unable to load categories' } }),
}));

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: { backgroundSubtle: '#F7F8FC' },
      dimensions: { tabBarHeight: 64 },
      spacing: { sectionGap: 20, xxl: 40 },
    },
  }),
}));

const category = (id: string, transactionType: 'EXPENSE' | 'INCOME', count = 0) => ({
  id,
  name: id,
  transactionType,
  iconBackground: '#FFFFFF',
  amount: count * 100,
  transactionCount: count,
  latestTransactionDate: count ? '2026-10-01T12:00:00' : undefined,
});

describe('CategoriesScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCategoriesQuery.mockReturnValue({
      data: [category('FOOD', 'EXPENSE', 2), category('SALARY', 'INCOME', 1)],
      isLoading: false,
      isError: false,
      isRefetching: false,
      refetch: mockRefetch,
    });
  });

  it('filters both sections and returns to Profile', async () => {
    const { getByRole, getByTestId } = await render(<CategoriesScreen />);

    expect(getByTestId('selected-filter').props.children).toBe('ALL');
    expect(getByTestId('all-categories').props.children).toBe('');

    await fireEvent.press(getByRole('button', { name: 'Expense' }));

    expect(getByTestId('selected-filter').props.children).toBe('EXPENSE');
    expect(getByTestId('frequent-categories').props.children).toBe('FOOD');
    expect(getByTestId('all-categories').props.children).toBe('');

    await fireEvent.press(getByRole('button', { name: 'Back' }));
    expect(mockGoBack).toHaveBeenCalledTimes(1);
  });

  it('shows loading and retry states', async () => {
    mockCategoriesQuery.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
      isRefetching: false,
      refetch: mockRefetch,
    });
    const loading = await render(<CategoriesScreen />);
    expect(loading.getByTestId('categories-loader').props.children).toBe('Loading categories...');

    mockCategoriesQuery.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      isRefetching: false,
      error: new Error('Network error'),
      refetch: mockRefetch,
    });
    const failure = await render(<CategoriesScreen />);
    await fireEvent.press(failure.getByRole('button', { name: 'Retry' }));

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });
});
