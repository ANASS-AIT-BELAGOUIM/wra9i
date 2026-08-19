import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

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

        <Pressable
          accessibilityRole="button"
          onPress={() => void Linking.openURL('https://wra9i.site')}
          style={({ pressed }) => [styles.websiteBtn, pressed && styles.pressed]}
        >
          <View style={styles.websiteBtnLeft}>
            <View style={styles.globeIconWrap}>
              <Ionicons name="globe-outline" size={20} color={colors.primary} />
            </View>
            <View>
              <Text style={styles.websiteBtnTitle}>Site web officiel</Text>
              <Text style={styles.websiteBtnSubtitle}>wra9i.site</Text>
            </View>
          </View>
          <Ionicons name="open-outline" size={18} color={colors.textSecondary} />
        </Pressable>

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
  websiteBtn: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  websiteBtnLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  globeIconWrap: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  websiteBtnTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  websiteBtnSubtitle: {
    color: colors.primary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  pressed: {
    opacity: 0.75,
  },
  meta: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: spacing.xs,
  },
});
