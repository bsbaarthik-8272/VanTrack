import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { csvExporter, pdfExporter } from '../../exporters';
import { reportExportService, reportFileService } from '../../services';
import { ReportsScreen } from '../ReportsScreen';

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: jest.fn(),
  }),
}));

jest.mock('../../components/ReportDateRangePicker', () => ({
  ReportDateRangePicker: () => null,
}));

jest.mock('../../hooks', () => ({
  useMonthlyAnalyticsQuery: () => ({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  }),
  useMonthlyTrendQuery: () => ({
    data: undefined,
    isLoading: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  }),
}));

jest.mock('../../services', () => ({
  reportExportService: {
    exportReport: jest.fn(),
  },
  reportFileService: {
    write: jest.fn(),
  },
}));

jest.mock('../../exporters', () => ({
  csvExporter: {
    export: jest.fn(),
  },
  pdfExporter: {
    export: jest.fn(),
  },
}));

const mockedExportReport = jest.mocked(reportExportService.exportReport);
const mockedWrite = jest.mocked(reportFileService.write);
const mockedCsvExport = jest.mocked(csvExporter.export);
const mockedPdfExport = jest.mocked(pdfExporter.export);

describe('ReportsScreen export actions', () => {
  const reportResult = {
    format: 'pdf' as const,
    data: new ArrayBuffer(8),
    startDate: '2026-07-01',
    endDate: '2026-07-31',
  };

  const savedFile = {
    data: reportResult.data,
    fileName: 'transactions.pdf',
    mimeType: 'application/pdf' as const,
  };

  beforeEach(() => {
    mockedExportReport.mockReset();
    mockedWrite.mockReset();
    mockedCsvExport.mockReset();
    mockedPdfExport.mockReset();

    mockedExportReport.mockResolvedValue(reportResult);

    mockedPdfExport.mockReturnValue(savedFile);

    mockedCsvExport.mockReturnValue({
      data: reportResult.data,
      fileName: 'transactions.csv',
      mimeType: 'text/csv',
    });

    mockedWrite.mockResolvedValue({
      path: '/mock/cache/transactions.pdf',
      fileName: 'transactions.pdf',
      mimeType: 'application/pdf',
    });
  });

  it('highlights only the most recently selected quick-export format', async () => {
    const { getByTestId } = await render(<ReportsScreen />);
    const pdfButton = getByTestId('quick-export-pdf');
    const csvButton = getByTestId('quick-export-csv');
    const getBackgroundColor = (button: typeof pdfButton) =>
      StyleSheet.flatten(button.props.style).backgroundColor;
    const initialColor = getBackgroundColor(pdfButton);

    expect(getBackgroundColor(csvButton)).toBe(initialColor);

    await fireEvent.press(pdfButton);
    expect(getBackgroundColor(getByTestId('quick-export-pdf'))).not.toBe(initialColor);
    expect(getBackgroundColor(getByTestId('quick-export-csv'))).toBe(initialColor);
    expect(mockedExportReport).not.toHaveBeenCalled();

    await fireEvent.press(getByTestId('quick-export-csv'));
    expect(getBackgroundColor(getByTestId('quick-export-pdf'))).toBe(initialColor);
    expect(getBackgroundColor(getByTestId('quick-export-csv'))).not.toBe(initialColor);
    expect(mockedExportReport).not.toHaveBeenCalled();
  });

  it('selects PDF without exporting until Generate Report is pressed', async () => {
    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    expect(mockedExportReport).not.toHaveBeenCalled();
    expect(queryByTestId('reports-export-success')).toBeNull();
    expect(queryByTestId('reports-export-error')).toBeNull();

    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(mockedExportReport).toHaveBeenCalledWith('pdf', {
        startDate: expect.any(String),
        endDate: expect.any(String),
      });
    });

    expect(mockedPdfExport).toHaveBeenCalledWith(reportResult);

    await waitFor(() => {
      expect(mockedWrite).toHaveBeenCalledWith(savedFile);
    });

    expect(mockedCsvExport).not.toHaveBeenCalled();
  });

  it('exports CSV using the selected date range only after Generate Report is pressed', async () => {
    const csvResult = {
      ...reportResult,
      format: 'csv' as const,
    };

    const csvFile = {
      data: reportResult.data,
      fileName: 'transactions.csv',
      mimeType: 'text/csv' as const,
    };

    mockedExportReport.mockResolvedValue(csvResult);
    mockedCsvExport.mockReturnValue(csvFile);

    const { getByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-csv'));
    expect(mockedExportReport).not.toHaveBeenCalled();
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(mockedExportReport).toHaveBeenCalledWith('csv', {
        startDate: expect.any(String),
        endDate: expect.any(String),
      });
    });

    expect(mockedCsvExport).toHaveBeenCalledWith(csvResult);

    await waitFor(() => {
      expect(mockedWrite).toHaveBeenCalledWith(csvFile);
    });

    expect(mockedPdfExport).not.toHaveBeenCalled();
  });

  it('requires selecting a format before Generate Report can run', async () => {
    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    expect(queryByTestId('generate-format-pdf')).toBeNull();
    expect(queryByTestId('generate-format-csv')).toBeNull();
    expect(getByTestId('generate-report-button').props.accessibilityState.disabled).toBe(true);
    await fireEvent.press(getByTestId('generate-report-button'));
    expect(mockedExportReport).not.toHaveBeenCalled();

    await fireEvent.press(getByTestId('quick-export-pdf'));
    expect(getByTestId('generate-report-button').props.accessibilityState.disabled).toBe(false);
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(mockedExportReport).toHaveBeenCalledWith('pdf', expect.any(Object));
    });
  });

  it('ignores duplicate taps while an export is pending', async () => {
    let resolveExport!: (value: typeof reportResult) => void;

    mockedExportReport.mockReturnValue(
      new Promise((resolve) => {
        resolveExport = resolve;
      }),
    );

    const { getByTestId } = await render(<ReportsScreen />);
    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));
    await fireEvent.press(getByTestId('generate-report-button'));

    expect(mockedExportReport).toHaveBeenCalledTimes(1);

    resolveExport(reportResult);

    await waitFor(() => {
      expect(mockedWrite).toHaveBeenCalledTimes(1);
    });
  });

  it('releases the export lock after a failure', async () => {
    mockedExportReport
      .mockRejectedValueOnce(new Error('Network failure'))
      .mockResolvedValueOnce(reportResult);

    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('reports-export-error')).toBeTruthy();
    });

    expect(queryByTestId('reports-export-success')).toBeNull();

    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(mockedExportReport).toHaveBeenCalledTimes(2);
      expect(mockedWrite).toHaveBeenCalledTimes(1);
      expect(getByTestId('reports-export-success')).toBeTruthy();
    });

    expect(queryByTestId('reports-export-error')).toBeNull();
  });

  it('disables format selection while Generate Report is exporting', async () => {
    let resolveExport!: (value: typeof reportResult) => void;

    mockedExportReport.mockReturnValue(
      new Promise((resolve) => {
        resolveExport = resolve;
      }),
    );

    const { getByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('generate-report-button').props.accessibilityState).toMatchObject({
        busy: true,
        disabled: true,
      });
    });

    expect(getByTestId('quick-export-csv').props.accessibilityState).toEqual(
      expect.objectContaining({
        disabled: true,
      }),
    );

    resolveExport(reportResult);

    await waitFor(() => {
      expect(getByTestId('generate-report-button').props.accessibilityState).toMatchObject({
        busy: false,
        disabled: false,
      });
    });
  });

  it('shows loading on Generate Report while exporting', async () => {
    let resolveExport!: (value: typeof reportResult) => void;

    mockedExportReport.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveExport = resolve;
      }),
    );

    const { getByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('generate-report-button').props.accessibilityState).toMatchObject({
        busy: true,
        disabled: true,
      });
    });

    resolveExport(reportResult);

    await waitFor(() => {
      expect(getByTestId('generate-report-button').props.accessibilityState).toMatchObject({
        busy: false,
        disabled: false,
      });
    });
  });

  it('shows success feedback after the report is saved', async () => {
    const { getByTestId, getByText, queryByTestId } = await render(<ReportsScreen />);

    expect(queryByTestId('reports-export-success')).toBeNull();

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('reports-export-success')).toBeTruthy();
      expect(getByText('Export successful')).toBeTruthy();
      expect(getByText('transactions.pdf was exported successfully.')).toBeTruthy();
    });

    expect(mockedWrite).toHaveBeenCalledWith(savedFile);
  });

  it('clears export feedback after five seconds', async () => {
    jest.useFakeTimers();

    try {
      const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

      await fireEvent.press(getByTestId('quick-export-pdf'));
      await fireEvent.press(getByTestId('generate-report-button'));

      await waitFor(() => {
        expect(getByTestId('reports-export-success')).toBeTruthy();
      });

      await act(async () => {
        jest.advanceTimersByTime(5000);
      });

      expect(queryByTestId('reports-export-success')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('clears export error feedback after five seconds', async () => {
    jest.useFakeTimers();
    mockedExportReport.mockRejectedValueOnce(new Error('Export failed'));

    try {
      const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

      await fireEvent.press(getByTestId('quick-export-pdf'));
      await fireEvent.press(getByTestId('generate-report-button'));

      await waitFor(() => {
        expect(getByTestId('reports-export-error')).toBeTruthy();
      });

      await act(async () => {
        jest.advanceTimersByTime(5000);
      });

      expect(queryByTestId('reports-export-error')).toBeNull();
    } finally {
      jest.useRealTimers();
    }
  });

  it('shows safe error feedback when report export fails', async () => {
    mockedExportReport.mockRejectedValueOnce(new Error('Sensitive internal exception details'));

    const { getByTestId, getByText, queryByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('reports-export-error')).toBeTruthy();
      expect(getByText('Export failed')).toBeTruthy();
      expect(getByText('Something went wrong. Please try again.')).toBeTruthy();
    });

    expect(queryByTestId('reports-export-success')).toBeNull();

    const errorFeedback = getByTestId('reports-export-error');
    expect(errorFeedback.props.accessibilityRole).toBe('alert');
  });

  it('shows error feedback when saving the exported file fails', async () => {
    mockedWrite.mockRejectedValueOnce(new Error('Sensitive file-system exception details'));

    const { getByTestId, getByText, queryByTestId } = await render(<ReportsScreen />);

    await fireEvent.press(getByTestId('quick-export-pdf'));
    await fireEvent.press(getByTestId('generate-report-button'));

    await waitFor(() => {
      expect(getByTestId('reports-export-error')).toBeTruthy();
      expect(getByText('Export failed')).toBeTruthy();
    });

    expect(queryByTestId('reports-export-success')).toBeNull();
    expect(mockedWrite).toHaveBeenCalledTimes(1);
  });

  it('provides accessible labels for export actions and Generate Report', async () => {
    const { getByTestId, queryByTestId } = await render(<ReportsScreen />);

    expect(getByTestId('quick-export-pdf').props.accessibilityLabel).toBe(
      'Select report format PDF',
    );
    expect(getByTestId('quick-export-csv').props.accessibilityLabel).toBe(
      'Select report format CSV',
    );
    expect(queryByTestId('generate-format-pdf')).toBeNull();
    expect(queryByTestId('generate-format-csv')).toBeNull();
    expect(getByTestId('generate-report-button').props.accessibilityLabel).toBe(
      'Select a report format first',
    );
  });
});
