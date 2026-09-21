import { render } from '@testing-library/react-native';

import { DashboardHeader } from '../DashboardHeader';

describe('DashboardHeader', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the user name', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('Good morning, Sai')).toBeTruthy();
  });

  it('renders Good morning between 5 AM and 11 AM', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T08:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('Good morning, Sai')).toBeTruthy();
  });

  it('renders Good afternoon between 12 PM and 4 PM', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T14:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('Good afternoon, Sai')).toBeTruthy();
  });

  it('renders Good evening between 5 PM and 8 PM', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T18:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('Good evening, Sai')).toBeTruthy();
  });

  it('renders Good night from 9 PM until 4 AM', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T22:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('Good night, Sai')).toBeTruthy();
  });

  it('renders the current month and year', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('September 2026')).toBeTruthy();
  });

  it('renders the profile avatar', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByRole } = await render(<DashboardHeader name="Sai" />);

    expect(
      getByRole('image', {
        name: 'Profile avatar',
      }),
    ).toBeTruthy();
  });

  it('renders the avatar initial', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByText } = await render(<DashboardHeader name="Sai" />);

    expect(getByText('S')).toBeTruthy();
  });

  it('provides an accessible header', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByRole } = await render(<DashboardHeader name="Sai" />);

    const header = getByRole('header');

    expect(header).toBeTruthy();
    expect(header.props.accessibilityLabel).toContain('Good morning, Sai');
    expect(header.props.accessibilityLabel).toContain('September 2026');
  });

  it('renders different user names correctly', async () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-09-21T10:00:00'));

    const { getByText } = await render(<DashboardHeader name="Aarthik" />);

    expect(getByText('Good morning, Aarthik')).toBeTruthy();
  });
});
