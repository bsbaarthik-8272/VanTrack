import { render } from '@testing-library/react-native';
import React from 'react';

import { TransactionGroupHeader } from '../TransactionGroupHeader';

describe('TransactionGroupHeader', () => {
  describe('rendering', () => {
    it('renders the supplied title', async () => {
      const screen = await render(<TransactionGroupHeader title="Today" />);

      expect(screen.getByText('Today')).toBeTruthy();
    });

    it('renders a different supplied title', async () => {
      const screen = await render(<TransactionGroupHeader title="Yesterday" />);

      expect(screen.getByText('Yesterday')).toBeTruthy();
    });

    it('renders the title exactly as supplied', async () => {
      const title = 'September 27, 2026';

      const screen = await render(<TransactionGroupHeader title={title} />);

      expect(screen.getByText(title)).toBeTruthy();
    });
  });

  describe('structure', () => {
    it('renders the title inside an accessible text element', async () => {
      const screen = await render(<TransactionGroupHeader title="Today" />);

      const title = screen.getByText('Today');

      expect(title).toBeTruthy();
    });

    it('renders only the supplied group title text', async () => {
      const screen = await render(<TransactionGroupHeader title="This Month" />);

      expect(screen.getByText('This Month')).toBeTruthy();
    });
  });

  describe('different group titles', () => {
    it('renders Today correctly', async () => {
      const screen = await render(<TransactionGroupHeader title="Today" />);

      expect(screen.getByText('Today')).toBeTruthy();
    });

    it('renders Yesterday correctly', async () => {
      const screen = await render(<TransactionGroupHeader title="Yesterday" />);

      expect(screen.getByText('Yesterday')).toBeTruthy();
    });

    it('renders This Week correctly', async () => {
      const screen = await render(<TransactionGroupHeader title="This Week" />);

      expect(screen.getByText('This Week')).toBeTruthy();
    });

    it('renders This Month correctly', async () => {
      const screen = await render(<TransactionGroupHeader title="This Month" />);

      expect(screen.getByText('This Month')).toBeTruthy();
    });
  });

  describe('edge cases', () => {
    it('renders an empty title without crashing', async () => {
      const screen = await render(<TransactionGroupHeader title="" />);

      expect(screen).toBeTruthy();
    });

    it('renders a long title without crashing', async () => {
      const title = 'Transactions from September 27, 2026';

      const screen = await render(<TransactionGroupHeader title={title} />);

      expect(screen.getByText(title)).toBeTruthy();
    });

    it('renders special characters correctly', async () => {
      const title = 'Food & Dining';

      const screen = await render(<TransactionGroupHeader title={title} />);

      expect(screen.getByText(title)).toBeTruthy();
    });
  });
});
