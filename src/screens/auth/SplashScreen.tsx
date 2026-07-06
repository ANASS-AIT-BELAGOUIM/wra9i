import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { onboardingService } from '@/services/onboardingService';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const logo = require('../../assets/images/splash-logo-mark-v2.png');

export function SplashScreen({ navigation }: Props) {
  useEffect(() => {
    let active = true;
    const openApp = async () => {
      try {
        const complete = await onboardingService.isComplete();
        if (!active) return;
        if (complete) {
          navigation.replace('MainTabs', { screen: 'Dashboard' });
        } else {
          navigation.replace('Onboarding1');
        }
      } catch {
        if (active) navigation.replace('Onboarding1');
      }
    };
    const timer = setTimeout(() => void openApp(), 900);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Image
            accessibilityLabel="Logo Wra9i"
            resizeMode="contain"
            source={logo}
            style={styles.logo}
          />
        </View>
        <View style={styles.branding}>
          <Text style={styles.brand}>Wra9i</Text>
          <Text style={styles.tagline}>
            Vos véhicules et leurs échéances, simplement.
          </Text>
        </View>
        <ActivityIndicator color={colors.primary} size="small" style={styles.spinner} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    height: 120,
    width: 120,
  },
  branding: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  brand: {
    color: colors.text,
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 280,
    textAlign: 'center',
  },
  spinner: {
    marginTop: spacing.md,
  },
});
