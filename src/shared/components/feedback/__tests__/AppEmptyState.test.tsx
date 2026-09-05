import { render } from '@testing-library/react-native';

import { AppText } from '../../text';
import { AppEmptyState } from '../AppEmptyState';

describe('AppEmptyState', () => {
  it('renders the title', async () => {
    const { getByText } = await render(<AppEmptyState title="No trips found" />);

    expect(getByText('No trips found')).toBeTruthy();
  });

  it('renders the description when provided', async () => {
    const { getByText } = await render(
      <AppEmptyState title="No trips found" description="Create a trip to get started." />,
    );

    expect(getByText('Create a trip to get started.')).toBeTruthy();
  });

  it('renders icon and action when provided', async () => {
    const { getByText } = await render(
      <AppEmptyState
        title="No trips found"
        icon={<AppText testID="empty-icon">Icon</AppText>}
        action={<AppText testID="empty-action">Action</AppText>}
      />,
    );

    expect(getByText('Icon')).toBeTruthy();
    expect(getByText('Action')).toBeTruthy();
  });
});
