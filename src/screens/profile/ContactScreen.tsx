import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Linking, StyleSheet, Text } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Contact'>;

const supportEmail = 'support@wra9i.ma';

export function ContactScreen({ navigation }: Props) {
  const openEmail = async () => {
    const url = `mailto:${supportEmail}?subject=Aide%20Wra9i`;
    if (await Linking.canOpenURL(url)) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Contact', `Écrivez-nous à ${supportEmail}.`);
    }
  };

  return (
    <Screen>
      <AppHeader onBack={() => navigation.goBack()} title="Contact" />
      <AppCard style={styles.card}>
        <Text style={styles.title}>Besoin d’aide ?</Text>
        <Text style={styles.description}>
          Décrivez le problème rencontré sans joindre de données personnelles ou de
          documents confidentiels.
        </Text>
        <Text selectable style={styles.email}>
          {supportEmail}
        </Text>
        <AppButton onPress={() => void openEmail()} title="Envoyer un e-mail" />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  email: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
});
