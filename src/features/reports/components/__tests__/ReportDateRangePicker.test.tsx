import { fireEvent, render } from '@testing-library/react-native';
import dayjs from 'dayjs';

import { ReportDateRangePicker } from '../ReportDateRangePicker';

jest.mock('react-native-ui-datepicker', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');

  return {
    __esModule: true,
    default: ({
      onChange,
      maxDate,
    }: {
      onChange: (value: { startDate?: Date; endDate?: Date }) => void;
      maxDate: Date;
    }) =>
      React.createElement(
        React.Fragment,
        null,
        React.createElement(Text, { testID: 'date-picker' }, 'Date Picker'),
        React.createElement(
          Text,
          { testID: 'date-picker-max-date' },
          [
            maxDate.getFullYear(),
            String(maxDate.getMonth() + 1).padStart(2, '0'),
            String(maxDate.getDate()).padStart(2, '0'),
          ].join('-'),
        ),
        React.createElement(
          Pressable,
          {
            testID: 'select-range',
            onPress: () =>
              onChange({
                startDate: new Date(2026, 6, 1),
                endDate: new Date(2026, 6, 31),
              }),
          },
          React.createElement(Text, null, 'Select Range'),
        ),
        React.createElement(
          Pressable,
          {
            testID: 'select-invalid-range',
            onPress: () =>
              onChange({
                startDate: new Date(2026, 6, 31),
                endDate: new Date(2026, 6, 1),
              }),
          },
          React.createElement(Text, null, 'Select Invalid Range'),
        ),
        React.createElement(
          Pressable,
          {
            testID: 'select-no-start-date',
            onPress: () =>
              onChange({
                startDate: undefined,
                endDate: undefined,
              }),
          },
          React.createElement(Text, null, 'Clear Selection'),
        ),
      ),
    useDefaultStyles: () => ({}),
  };
});

describe('ReportDateRangePicker', () => {
  it('renders the date picker and presets', async () => {
    const { getByText, getByTestId } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="thisMonth"
        onChange={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(getByText('This Month')).toBeTruthy();
    expect(getByText('Last Month')).toBeTruthy();
    expect(getByText('Custom')).toBeTruthy();
    expect(getByTestId('date-picker')).toBeTruthy();
  });

  it('commits a custom range when Done is pressed', async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();

    const { getByTestId, getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: null,
          endDate: null,
        }}
        preset="custom"
        onChange={onChange}
        onClose={onClose}
      />,
    );

    await fireEvent.press(getByTestId('select-range'));
    await fireEvent.press(getByLabelText('Save date range'));

    expect(onChange).toHaveBeenCalledWith(
      {
        startDate: '2026-07-01',
        endDate: '2026-07-31',
      },
      'custom',
    );

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes without committing when Cancel is pressed', async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();

    const { getByText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="thisMonth"
        onChange={onChange}
        onClose={onClose}
      />,
    );

    await fireEvent.press(getByText('Cancel'));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('selects the current month preset with correct boundaries', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: null,
          endDate: null,
        }}
        preset="custom"
        onChange={onChange}
        onClose={jest.fn()}
      />,
    );

    await fireEvent.press(getByLabelText('This Month'));

    expect(onChange).toHaveBeenCalledWith(
      {
        startDate: dayjs().startOf('month').format('YYYY-MM-DD'),
        endDate: dayjs().endOf('month').format('YYYY-MM-DD'),
      },
      'thisMonth',
    );
  });

  it('selects the previous month preset with correct boundaries', async () => {
    const onChange = jest.fn();
    const { getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: null,
          endDate: null,
        }}
        preset="custom"
        onChange={onChange}
        onClose={jest.fn()}
      />,
    );

    const lastMonth = dayjs().subtract(1, 'month');

    await fireEvent.press(getByLabelText('Last Month'));

    expect(onChange).toHaveBeenCalledWith(
      {
        startDate: lastMonth.startOf('month').format('YYYY-MM-DD'),
        endDate: lastMonth.endOf('month').format('YYYY-MM-DD'),
      },
      'lastMonth',
    );
  });

  it('preserves the current range when Custom is selected', async () => {
    const onChange = jest.fn();
    const value = {
      startDate: '2026-07-05',
      endDate: '2026-07-20',
    };

    const { getByLabelText } = await render(
      <ReportDateRangePicker
        value={value}
        preset="thisMonth"
        onChange={onChange}
        onClose={jest.fn()}
      />,
    );

    await fireEvent.press(getByLabelText('Custom'));

    expect(onChange).toHaveBeenCalledWith(value, 'custom');
  });

  it('does not commit or close an invalid custom range', async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();

    const { getByTestId, getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="custom"
        onChange={onChange}
        onClose={onClose}
      />,
    );

    await fireEvent.press(getByTestId('select-invalid-range'));
    await fireEvent.press(getByLabelText('Save date range'));

    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('does not commit or close when the start date is missing', async () => {
    const onChange = jest.fn();
    const onClose = jest.fn();

    const { getByTestId, getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="custom"
        onChange={onChange}
        onClose={onClose}
      />,
    );

    await fireEvent.press(getByTestId('select-no-start-date'));
    await fireEvent.press(getByLabelText('Save date range'));

    expect(onChange).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('restricts date selection to today or earlier', async () => {
    const { getByTestId } = await render(
      <ReportDateRangePicker
        value={{
          startDate: null,
          endDate: null,
        }}
        preset="custom"
        onChange={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(getByTestId('date-picker-max-date').props.children).toBe(dayjs().format('YYYY-MM-DD'));
  });

  it('exposes accessible labels and button roles for date controls', async () => {
    const { getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="thisMonth"
        onChange={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(getByLabelText('This Month').props.accessibilityRole).toBe('button');
    expect(getByLabelText('Last Month').props.accessibilityRole).toBe('button');
    expect(getByLabelText('Custom').props.accessibilityRole).toBe('button');
    expect(getByLabelText('Cancel date range').props.accessibilityRole).toBe('button');
    expect(getByLabelText('Save date range').props.accessibilityRole).toBe('button');
  });

  it('announces the selected date-range preset', async () => {
    const { getByLabelText } = await render(
      <ReportDateRangePicker
        value={{
          startDate: '2026-07-01',
          endDate: '2026-07-31',
        }}
        preset="thisMonth"
        onChange={jest.fn()}
        onClose={jest.fn()}
      />,
    );

    expect(getByLabelText('This Month').props.accessibilityState).toMatchObject({ selected: true });
    expect(getByLabelText('Last Month').props.accessibilityState).toMatchObject({
      selected: false,
    });
    expect(getByLabelText('Custom').props.accessibilityState).toMatchObject({
      selected: false,
    });
  });
});
