import type { StyleProp, ViewStyle } from 'react-native';

import { LoadingIndicator } from '../../../shared/components/loaders';

export interface TransactionLoadingStateProps {
  style?: StyleProp<ViewStyle>;
}

export const TransactionLoadingState = ({ style }: TransactionLoadingStateProps) => {
  return <LoadingIndicator accessibilityLabel="Loading transactions" style={style} />;
};
