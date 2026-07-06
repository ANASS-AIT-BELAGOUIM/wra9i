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
        <Image
          accessibilityLabel="Logo Wra9i"
          resizeMode="contain"
          source={logo}
          style={styles.logo}
        />
        <Text style={styles.brand}>Wra9i</Text>
        <Text style={styles.tagline}>
          Vos véhicules et leurs échéances, simplement.
        </Text>
        <ActivityIndicator color={colors.primary} size="small" />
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
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  logo: {
    height: 150,
    width: 150,
  },
  brand: {
    color: colors.text,
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
  },
  tagline: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 320,
    textAlign: 'center',
  },
});
