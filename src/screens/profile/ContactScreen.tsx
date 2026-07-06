import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Linking, StyleSheet, Text } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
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
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Contact"
        align="center"
      />
      <AppCard style={styles.card} padding="large">
        <Text style={styles.title}>Besoin d’aide ?</Text>
        <Text style={styles.description}>
          Décrivez le problème rencontré sans joindre de données personnelles ou de
          documents confidentiels.
        </Text>
        <Text selectable style={styles.email}>
          {supportEmail}
        </Text>
        <AppButton onPress={() => void openEmail()} title="Envoyer un e-mail" style={styles.button} />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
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
    fontWeight: typography.weights.bold,
    marginVertical: spacing.xs,
  },
  button: {
    marginTop: spacing.xs,
  },
});
