import { View } from 'react-native';

import { AppErrorState, AppFeedback, AppLoader } from '../../../shared/components';
import type { UserFacingError } from '../../../shared/errors';

export interface ReportQueryStateProps {
  isLoading: boolean;
  isError: boolean;
  hasData: boolean;
  error: UserFacingError | null;
  loadingMessage: string;
  errorTitle: string;
  retryLabel: string;
  loadingTestID: string;
  errorTestID: string;
  refreshErrorTestID: string;
  onRetry: () => void;
}

export const ReportQueryState = ({
  isLoading,
  isError,
  hasData,
  error,
  loadingMessage,
  errorTitle,
  retryLabel,
  loadingTestID,
  errorTestID,
  refreshErrorTestID,
  onRetry,
}: ReportQueryStateProps) => {
  const shouldShowInitialError = isError && !hasData;
  const shouldShowRefreshError = isError && hasData;

  return (
    <>
      {shouldShowRefreshError && error ? (
        <AppFeedback
          variant="error"
          title={`${errorTitle} refresh failed`}
          message={error.message}
          testID={refreshErrorTestID}
        />
      ) : null}

      {isLoading && !hasData ? (
        <AppLoader message={loadingMessage} size="small" testID={loadingTestID} />
      ) : null}

      {shouldShowInitialError && error ? (
        <View testID={errorTestID}>
          <AppErrorState
            error={error}
            title={errorTitle}
            retryLabel={retryLabel}
            onRetry={onRetry}
          />
        </View>
      ) : null}
    </>
  );
};
