import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, Screen } from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotFound'>;

/* eslint-disable @typescript-eslint/no-require-imports */
const notFoundImage = require('@/assets/images/not-found-404-illustration.png') as number;
/* eslint-enable @typescript-eslint/no-require-imports */

export function NotFoundScreen({ navigation }: Props) {
  return (
    <Screen hasTabBar={false}>

      <View style={styles.container}>
        <AppCard padding="large" style={styles.card} variant="elevated">
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Ionicons name="compass-outline" size={14} color={colors.secondary} />
              <Text style={styles.badgeText}>ERROR 404</Text>
            </View>
          </View>

          <View style={styles.imageContainer}>
            <Image
              source={notFoundImage}
              style={styles.heroImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.title}>Oups ! Page introuvable</Text>
          <Text style={styles.description}>
            La page que vous recherchez semble introuvable, a été déplacée ou n’est plus disponible.
          </Text>

          <View style={styles.actions}>
            <AppButton
              leftIcon={<Ionicons name="home-outline" size={18} color={colors.white} />}
              onPress={() => navigation.replace('MainTabs', { screen: 'Dashboard' })}
              title="Retour au tableau de bord"
              variant="primary"
            />
            <AppButton
              leftIcon={<Ionicons name="car-sport-outline" size={18} color={colors.primary} />}
              onPress={() => navigation.replace('MainTabs', { screen: 'Vehicles' })}
              title="Voir mes véhicules"
              variant="outline"
            />
          </View>
        </AppCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.md,
  },
  card: {
    alignItems: 'center',
    borderRadius: radii.card,
    gap: spacing.md,
    paddingVertical: spacing.xl,
    ...shadows.card,
  },
  badgeRow: {
    alignItems: 'center',
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.secondarySoft,
    borderRadius: radii.round,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  badgeText: {
    color: colors.secondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.wide,
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 200,
    width: '100%',
    marginVertical: spacing.xs,
  },
  heroImage: {
    height: '100%',
    width: '100%',
    maxWidth: 280,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 320,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
    width: '100%',
  },
});
