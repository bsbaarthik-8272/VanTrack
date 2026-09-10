import { Image, StyleSheet, View } from 'react-native';

import VanTrackLogo from '../../../assets/images/VanTrackLogo.png';
import { AppScreen, AppText, LoadingIndicator } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

const SplashScreen = (): React.JSX.Element => {
  const { theme } = useTheme();

  return (
    <AppScreen
      edges={['left', 'right']}
      style={[
        styles.screen,
        {
          backgroundColor: theme.colors.background,
          borderColor: theme.colors.border.subtle,
        },
      ]}
    >
      <View style={styles.content}>
        <View style={styles.topSpacer} />

        <View style={styles.brandBlock}>
          <Image
            source={VanTrackLogo}
            resizeMode="contain"
            style={styles.logo}
            accessibilityLabel="VanTrack logo"
            accessibilityRole="image"
          />

          <AppText
            accessibilityRole="header"
            style={[
              styles.brandName,
              {
                color: theme.colors.text.heading,
              },
            ]}
          >
            VanTrack
          </AppText>

          <AppText
            style={[
              styles.tagline,
              {
                color: theme.colors.text.secondary,
              },
            ]}
          >
            Smart Finance, effortlessly managed
          </AppText>
        </View>

        <View style={styles.bottomBlock}>
          <View
            accessible
            accessibilityLabel="Loading"
            accessibilityRole="progressbar"
            style={styles.loaderRow}
          >
            <LoadingIndicator size="small" color={theme.colors.primary} />
          </View>

          <AppText
            style={[
              styles.version,
              {
                color: theme.colors.text.secondary,
              },
            ]}
          >
            Version 1.0
          </AppText>

          <AppText
            style={[
              styles.securityText,
              {
                color: theme.colors.primary,
              },
            ]}
          >
            Secured by authentication
          </AppText>
        </View>
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  screen: {
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    paddingTop: 72,
    paddingBottom: 44,
  },

  content: {
    flex: 1,
    justifyContent: 'space-between',
  },

  topSpacer: {
    height: 120,
  },

  brandBlock: {
    height: 240,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },

  logo: {
    width: 92,
    height: 92,
    marginBottom: 12,
  },

  brandName: {
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 42,
    letterSpacing: -0.5,
  },

  tagline: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
    textAlign: 'center',
  },

  bottomBlock: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
  },

  loaderRow: {
    width: 72,
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  version: {
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
  },

  securityText: {
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
    opacity: 0.78,
  },
});

export default SplashScreen;
