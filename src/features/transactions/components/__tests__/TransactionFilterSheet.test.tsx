import { fireEvent, render } from '@testing-library/react-native';
import React from 'react';

import { TransactionFilterSheet } from '../TransactionFilterSheet';

const mockUseTheme = jest.fn();

jest.mock('../../../../shared/theme', () => ({
  useTheme: () => mockUseTheme(),
}));

jest.mock('../../../../shared/components', () => {
  const { Text } = require('react-native');

  return {
    AppIcon: ({ name, accessibilityLabel }: { name: string; accessibilityLabel?: string }) => (
      <Text accessibilityLabel={accessibilityLabel} testID={`app-icon-${name}`}>
        {name}
      </Text>
    ),
  };
});

const mockTheme = {
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 40,
  },

  radius: {
    full: 999,
    lg: 12,
    xl: 20,
  },

  colors: {
    overlay: 'rgba(0, 0, 0, 0.5)',
    surface: '#FFFFFF',
    surfaceMuted: '#F3F4F6',
    border: {
      subtle: '#E5E7EB',
    },
    primary: '#2563EB',
    text: {
      primary: '#111827',
      heading: '#111827',
    },
  },

  dimensions: {
    iconSize: 24,
    inputHeight: 48,
  },

  typography: {
    heading3: {
      fontSize: 20,
      lineHeight: 28,
    },

    bodyMedium: {
      fontSize: 16,
      lineHeight: 24,
    },
  },

  shadows: {
    lg: {},
  },
};

const options = [
  {
    label: 'Food',
    value: 'FOOD',
  },
  {
    label: 'Travel',
    value: 'TRAVEL',
  },
  {
    label: 'Shopping',
    value: 'SHOPPING',
  },
];

const createDefaultProps = () => ({
  visible: true,
  title: 'Select Category',
  options,
  selectedValue: undefined,
  onSelect: jest.fn(),
  onClose: jest.fn(),
});

describe('TransactionFilterSheet', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseTheme.mockReturnValue({
      theme: mockTheme,
    });
  });

  describe('rendering', () => {
    it('renders the sheet when visible is true', async () => {
      const screen = await render(<TransactionFilterSheet {...createDefaultProps()} />);

      expect(screen.getByText('Select Category')).toBeTruthy();
    });

    it('does not render the sheet content when visible is false', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} visible={false} />,
      );

      expect(screen.queryByText('Select Category')).toBeNull();
    });

    it('renders the supplied title', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} title="Sort Transactions" />,
      );

      expect(screen.getByText('Sort Transactions')).toBeTruthy();
    });

    it('renders every supplied option', async () => {
      const screen = await render(<TransactionFilterSheet {...createDefaultProps()} />);

      expect(screen.getByText('Food')).toBeTruthy();
      expect(screen.getByText('Travel')).toBeTruthy();
      expect(screen.getByText('Shopping')).toBeTruthy();
    });

    it('renders the close button', async () => {
      const screen = await render(<TransactionFilterSheet {...createDefaultProps()} />);

      expect(
        screen.getByRole('button', {
          name: 'Close',
        }),
      ).toBeTruthy();
    });

    it('renders the close icon', async () => {
      const screen = await render(<TransactionFilterSheet {...createDefaultProps()} />);

      expect(screen.getByTestId('app-icon-close')).toBeTruthy();
    });
  });

  describe('option selection state', () => {
    it('marks no option as selected when selectedValue is undefined', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue={undefined} />,
      );

      const foodOption = screen.getByRole('radio', {
        name: 'Food',
      });

      const travelOption = screen.getByRole('radio', {
        name: 'Travel',
      });

      const shoppingOption = screen.getByRole('radio', {
        name: 'Shopping',
      });

      expect(foodOption.props.accessibilityState.selected).toBe(false);
      expect(travelOption.props.accessibilityState.selected).toBe(false);
      expect(shoppingOption.props.accessibilityState.selected).toBe(false);
    });

    it('marks the matching option as selected', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="TRAVEL" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Travel',
        }).props.accessibilityState.selected,
      ).toBe(true);
    });

    it('marks non-matching options as unselected', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="TRAVEL" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Food',
        }).props.accessibilityState.selected,
      ).toBe(false);

      expect(
        screen.getByRole('radio', {
          name: 'Shopping',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });

    it('marks the first option as selected when its value is selected', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="FOOD" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Food',
        }).props.accessibilityState.selected,
      ).toBe(true);
    });

    it('marks the last option as selected when its value is selected', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="SHOPPING" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Shopping',
        }).props.accessibilityState.selected,
      ).toBe(true);
    });

    it('renders all options as unselected when selectedValue does not match', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="UNKNOWN" />,
      );

      expect(
        screen.getByRole('radio', {
          name: 'Food',
        }).props.accessibilityState.selected,
      ).toBe(false);

      expect(
        screen.getByRole('radio', {
          name: 'Travel',
        }).props.accessibilityState.selected,
      ).toBe(false);

      expect(
        screen.getByRole('radio', {
          name: 'Shopping',
        }).props.accessibilityState.selected,
      ).toBe(false);
    });
  });

  describe('option selection', () => {
    it('calls onSelect with the selected option value', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Food',
        }),
      );

      expect(props.onSelect).toHaveBeenCalledTimes(1);
      expect(props.onSelect).toHaveBeenCalledWith('FOOD');
    });

    it('calls onSelect with the Travel value', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Travel',
        }),
      );

      expect(props.onSelect).toHaveBeenCalledTimes(1);
      expect(props.onSelect).toHaveBeenCalledWith('TRAVEL');
    });

    it('calls onSelect with the Shopping value', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Shopping',
        }),
      );

      expect(props.onSelect).toHaveBeenCalledTimes(1);
      expect(props.onSelect).toHaveBeenCalledWith('SHOPPING');
    });

    it('closes the sheet after selecting an option', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Food',
        }),
      );

      expect(props.onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onSelect before onClose', async () => {
      const callOrder: string[] = [];

      const props = {
        ...createDefaultProps(),

        onSelect: jest.fn(() => {
          callOrder.push('onSelect');
        }),

        onClose: jest.fn(() => {
          callOrder.push('onClose');
        }),
      };

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Food',
        }),
      );

      expect(callOrder).toEqual(['onSelect', 'onClose']);
    });

    it('calls onSelect and onClose only once for one option press', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(
        screen.getByRole('radio', {
          name: 'Food',
        }),
      );

      expect(props.onSelect).toHaveBeenCalledTimes(1);
      expect(props.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('close behavior', () => {
    it('calls onClose when the backdrop is pressed', async () => {
      const props = createDefaultProps();

      const screen = await render(<TransactionFilterSheet {...props} />);

      await fireEvent.press(screen.getByRole('button', { name: 'Close filter sheet' }));

      expect(props.onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('empty options', () => {
    it('renders the sheet without options when options is empty', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} options={[]} />,
      );

      expect(screen.getByText('Select Category')).toBeTruthy();
      expect(screen.queryByRole('radio')).toBeNull();
    });
  });

  describe('duplicate selection prevention', () => {
    it('selects only the option matching selectedValue', async () => {
      const screen = await render(
        <TransactionFilterSheet {...createDefaultProps()} selectedValue="TRAVEL" />,
      );

      const selectedOptions = screen
        .getAllByRole('radio')
        .filter((option) => option.props.accessibilityState.selected === true);

      expect(selectedOptions).toHaveLength(1);
      expect(selectedOptions[0].props.children[0]).toBeTruthy();
    });
  });
});
