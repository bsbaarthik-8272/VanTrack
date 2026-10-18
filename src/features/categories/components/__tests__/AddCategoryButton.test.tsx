import { render } from '@testing-library/react-native';

import { ThemeProvider } from '../../../../shared/theme';
import { AddCategoryButton } from '../AddCategoryButton';

describe('AddCategoryButton', () => {
  it('is visibly present but unavailable until a creation flow is verified', async () => {
    const screen = await render(
      <ThemeProvider>
        <AddCategoryButton />
      </ThemeProvider>,
    );

    const button = screen.getByRole('button', { name: 'Add category unavailable' });

    expect(button.props.accessibilityState.disabled).toBe(true);
  });
});
