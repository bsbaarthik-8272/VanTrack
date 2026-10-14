import { useNavigation } from '@react-navigation/native';

import { TransactionsHeader } from '../../transactions/components/TransactionsHeader';

export const ReportsHeader = () => {
  const navigation = useNavigation();

  return (
    <TransactionsHeader
      title="Reports"
      subtitle="Export and review your financial reports"
      onBackPress={() => navigation.goBack()}
      headerAccessibilityLabel="Reports"
      backAccessibilityLabel="Go back from reports"
    />
  );
};
