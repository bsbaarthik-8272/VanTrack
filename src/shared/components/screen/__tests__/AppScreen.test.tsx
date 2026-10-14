import { render } from '@testing-library/react-native';

import { AppText } from '../../text';
import { AppScreen } from '../AppScreen';

describe('AppScreen', () => {
  it('renders children in a non-scrollable screen', async () => {
    const { getByText } = await render(
      <AppScreen>
        <AppText>Screen content</AppText>
      </AppScreen>,
    );

    expect(getByText('Screen content')).toBeTruthy();
  });

  it('renders a ScrollView when scrollable', async () => {
    const { getByText, getByTestId } = await render(
      <AppScreen scrollable scrollViewProps={{ testID: 'app-screen-scroll' }}>
        <AppText>Scrollable content</AppText>
      </AppScreen>,
    );

    expect(getByText('Scrollable content')).toBeTruthy();
    expect(getByTestId('app-screen-scroll')).toBeTruthy();
  });

  it('renders a non-intercepting overlay above scrollable content', async () => {
    const { getByTestId } = await render(
      <AppScreen scrollable overlay={<AppText testID="app-screen-overlay">Toast message</AppText>}>
        <AppText>Scrollable content</AppText>
      </AppScreen>,
    );

    expect(getByTestId('app-screen-overlay')).toBeTruthy();
  });

  it('accepts custom style and content container style', async () => {
    const { getByTestId } = await render(
      <AppScreen
        scrollable
        scrollViewProps={{ testID: 'app-screen-scroll' }}
        style={{ marginTop: 10 }}
        contentContainerStyle={{ paddingTop: 20 }}
      >
        <AppText>Screen content</AppText>
      </AppScreen>,
    );

    const scrollView = getByTestId('app-screen-scroll');

    expect(scrollView).toBeTruthy();
    expect(scrollView.props.contentContainerStyle).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          flexGrow: 1,
        }),
        expect.objectContaining({
          paddingTop: 20,
        }),
      ]),
    );
  });
});
