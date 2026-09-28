import type { ViewStyle } from 'react-native';

import { AppErrorState } from '../../../shared/components/feedback';
import type { UserFacingError } from '../../../shared/errors';

export interface TransactionErrorStateProps {
  error: UserFacingError;
  onRetry: () => void;
  style?: ViewStyle;
}

export const TransactionErrorState = ({ error, onRetry, style }: TransactionErrorStateProps) => {
  return (
    <AppErrorState
      error={error}
      title="Unable to load transactions"
      onRetry={onRetry}
      retryLabel="Try Again"
      style={style}
    />
  );
};
