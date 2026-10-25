import { render } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import type { GmailConnectionStatus, GmailImportResponse } from '../../types';
import { GmailConnectionStatusCard } from '../GmailConnectionStatusCard';

jest.mock('../../../../shared/components', () => {
  const React = require('react');
  const { Text, View } = require('react-native');

  return {
    AppCard: ({ children }: { children: ReactNode }) => <View>{children}</View>,
    AppText: ({ children, ...props }: { children: ReactNode }) => (
      <Text {...props}>{children}</Text>
    ),
  };
});

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => ({
    theme: {
      colors: {
        border: { subtle: '#E8EDF5' },
        status: {
          error: '#DC2626',
          info: '#2563EB',
          infoSurface: '#DBEAFE',
          success: '#16A34A',
          successSurface: '#DCFCE7',
        },
        text: { primary: '#1E293B' },
      },
      radius: { xxl: 24 },
      spacing: { lg: 24, md: 16, sm: 8, xs: 4 },
    },
  }),
}));

const disconnectedStatus: GmailConnectionStatus = {
  connected: false,
  emailAddress: null,
  connectedAt: null,
  requiresReauthorization: false,
  lastSuccessfulSyncAt: null,
};

const latestImport: GmailImportResponse = {
  emailsScanned: 10,
  newMessagesImported: 4,
  duplicateMessagesSkipped: 6,
  messagesProcessed: 4,
  transactionsCreated: 3,
  nonTransactionMessages: 1,
  duplicateTransactions: 0,
  processingFailures: 0,
  syncRangeStart: null,
  syncRangeEnd: null,
  lastSuccessfulSyncAt: null,
};

describe('GmailConnectionStatusCard', () => {
  it('renders a truthful disconnected state and safe null timestamp', async () => {
    const { getAllByText, getByText } = await render(
      <GmailConnectionStatusCard latestImport={null} status={disconnectedStatus} />,
    );

    expect(getByText('Not connected')).toBeTruthy();
    expect(getByText('Not imported yet')).toBeTruthy();
    expect(getAllByText('Not available')).toHaveLength(2);
  });

  it('prioritizes reconnection and displays backend-provided import counts', async () => {
    const { getByText, queryByText } = await render(
      <GmailConnectionStatusCard
        latestImport={latestImport}
        status={{
          connected: true,
          emailAddress: 'user@gmail.com',
          connectedAt: '2026-10-20T15:40:18',
          requiresReauthorization: true,
          lastSuccessfulSyncAt: '2026-10-21T08:55:10.125Z',
        }}
      />,
    );

    expect(getByText('Reconnect required')).toBeTruthy();
    expect(getByText('user@gmail.com')).toBeTruthy();
    expect(getByText('4')).toBeTruthy();
    expect(getByText('3')).toBeTruthy();
    expect(queryByText('2026-10-21T08:55:10.125Z')).toBeNull();
  });
});
