import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const logoImage = require('../../assets/images/logo.png');
const sceneImage = require('../../assets/images/SplashScreen.png');

export function SplashScreen({ navigation }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(opacity, {
      duration: 700,
      toValue: 1,
      useNativeDriver: true,
    });

    animation.start();

    const timeout = setTimeout(() => {
      navigation.replace('Onboarding1');
    }, 2000);

    return () => {
      animation.stop();
      clearTimeout(timeout);
    };
  }, [navigation, opacity]);

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View style={[styles.content, { opacity }]}>
        <View style={styles.logoSection}>
          <Animated.Image
            accessibilityLabel="Logo Wra9i"
            accessible
            resizeMode="contain"
            source={logoImage}
            style={styles.logoImage}
          />
          <Text style={styles.tagline}>
            Tous vos documents,{'\n'}toujours <Text style={styles.taglineAccent}>à jour</Text>.
          </Text>
        </View>

        <Animated.Image
          accessibilityLabel="Illustration de véhicule Wra9i"
          accessible
          resizeMode="cover"
          source={sceneImage}
          style={styles.sceneImage}
        />

        <View accessibilityLiveRegion="polite" style={styles.loading}>
          <ActivityIndicator color={colors.secondary} size="large" />
          <Text style={styles.loadingLabel}>Chargement</Text>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    flex: 1,
  },
  content: {
    flex: 1,
  },
  logoSection: {
    alignItems: 'center',
    gap: spacing.sm,
    height: '50%',
    justifyContent: 'center',
  },
  logoImage: {
    height: '62%',
    width: '58%',
  },
  tagline: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.subtitle,
    textAlign: 'center',
  },
  taglineAccent: {
    color: colors.secondary,
  },
  sceneImage: {
    flex: 1,
    width: '100%',
  },
  loading: {
    alignItems: 'center',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 104,
    paddingBottom: spacing.sm,
    paddingTop: spacing.md,
  },
  loadingLabel: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
});
