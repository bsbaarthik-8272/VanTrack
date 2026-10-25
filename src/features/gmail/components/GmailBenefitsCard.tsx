import { StyleSheet, View } from 'react-native';

import { AppCard, AppText } from '../../../shared/components';
import { useTheme } from '../../../shared/theme';

const benefits = [
  {
    icon: '\u{1F4B3}',
    title: 'Automatic Transaction\nImport',
    description: 'Import supported bank-alert emails.',
    height: 101,
  },
  {
    icon: '\u{1F9E0}',
    title: 'Transaction Detection',
    description: 'Creates transactions when alert data can be processed.',
    height: 84,
  },
  {
    icon: '\u{1F6E1}\u{FE0F}',
    title: 'Duplicate Detection',
    description: 'Prevents importing the same email twice.',
    height: 102,
  },
  {
    icon: '\u{26A1}',
    title: 'Manual Import',
    description: 'Start an import whenever you choose.',
    height: 102,
  },
] as const;

/** Feature-local benefits card matching the supplied Gmail Connection frame. */
export const GmailBenefitsCard = () => {
  const { theme } = useTheme();
  const styles = StyleSheet.create({
    card: {
      height: 529,
      borderWidth: 0,
      borderRadius: theme.radius.xxl,
      paddingTop: theme.spacing.lg,
      paddingHorizontal: theme.spacing.lg,
      paddingBottom: theme.spacing.lg,
      // The supplied 10px/35px shadow does not exist in the shared shadow scale.
      elevation: 4,
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.06,
      shadowRadius: 35,
    },
    heading: {
      color: theme.colors.text.primary,
      fontSize: 22,
      fontWeight: '700',
      lineHeight: 27,
    },
    list: {
      marginTop: theme.spacing.md + theme.spacing.xs / 2 - 1,
      gap: theme.spacing.md,
    },
    item: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor: theme.colors.border.subtle,
      borderRadius: theme.radius.card,
      padding: theme.spacing.md + theme.spacing.xs / 4,
    },
    iconBackground: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radius.headerButton,
      // #EEF4FF is supplied by the Gmail frame and differs from shared surfaceMuted.
      backgroundColor: '#EEF4FF',
    },
    icon: {
      color: theme.colors.text.primary,
      fontSize: 24,
      lineHeight: 29,
    },
    itemCopy: {
      flex: 1,
      marginLeft: theme.spacing.md - theme.spacing.xs / 4,
    },
    itemTitle: {
      color: theme.colors.text.primary,
      fontSize: 17,
      fontWeight: '700',
      lineHeight: 21,
    },
    itemDescription: {
      marginTop: theme.spacing.xs + theme.spacing.xs / 2,
      color: theme.colors.text.secondary,
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 21,
    },
  });

  return (
    <AppCard elevation="none" style={styles.card}>
      <AppText style={styles.heading}>What you'll get</AppText>
      <View style={styles.list}>
        {benefits.map((benefit) => (
          <View key={benefit.title} style={[styles.item, { height: benefit.height }]}>
            <View style={styles.iconBackground}>
              <AppText accessible={false} style={styles.icon}>
                {benefit.icon}
              </AppText>
            </View>
            <View style={styles.itemCopy}>
              <AppText style={styles.itemTitle}>{benefit.title}</AppText>
              <AppText style={styles.itemDescription}>{benefit.description}</AppText>
            </View>
          </View>
        ))}
      </View>
    </AppCard>
  );
};
