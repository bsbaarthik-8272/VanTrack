import { AppButton } from '../../../shared/components';
import type { ReportExportFormat } from '../types';

export interface GenerateReportButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  format: ReportExportFormat | null;
}

export const GenerateReportButton = ({
  onPress,
  disabled = false,
  loading = false,
  format,
}: GenerateReportButtonProps) => {
  return (
    <AppButton
      testID="generate-report-button"
      onPress={onPress}
      disabled={disabled || !format}
      loading={loading}
      accessibilityLabel={
        format ? `Generate report as ${format.toUpperCase()}` : 'Select a report format first'
      }
    >
      Generate Report
    </AppButton>
  );
};
