import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet, Text } from 'react-native';

import { AppCard, AppHeader, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

export function AboutScreen({ navigation }: Props) {
  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="À propos"
        align="center"
      />
      <AppCard style={styles.card} padding="large">
        <Image
          source={require('@/assets/images/logo-navbar.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
        <Text style={styles.tagline}>
          Tous vos papiers de véhicule, organisés au même endroit.
        </Text>
        <Text style={styles.description}>
          Wra9i aide les conducteurs au Maroc à suivre leurs véhicules, documents
          et échéances, même sans connexion Internet.
        </Text>
        <Text style={styles.meta}>Version 1.0.0 · MVP local</Text>
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  logoImage: {
    height: 52,
    width: 165,
    alignSelf: 'flex-start',
  },
  tagline: {
    color: colors.primary,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.semibold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: spacing.xs,
  },
});
