import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { onboardingService } from '@/services/onboardingService';
import { colors, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const logo = require('../../assets/images/splash-logo-mark-v2.png');
const heroImage = require('../../assets/images/dashboard-hero.png');

const { height } = Dimensions.get('window');

export function SplashScreen({ navigation }: Props) {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;

    // Moving dots animation
    Animated.loop(
      Animated.stagger(150, [
        Animated.sequence([
          Animated.timing(dot1, { toValue: -8, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(dot1, { toValue: 0, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(dot2, { toValue: -8, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(dot2, { toValue: 0, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(dot3, { toValue: -8, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(dot3, { toValue: 0, duration: 250, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
      ])
    ).start();

    const openApp = async () => {
      try {
        const complete = await onboardingService.isComplete();
        if (!active) return;
        if (complete) {
          navigation.replace('MainTabs');
        } else {
          navigation.replace('Onboarding1');
        }
      } catch {
        if (active) navigation.replace('Onboarding1');
      }
    };
    
    // 2.5s delay to let the user see the splash screen properly
    const timer = setTimeout(() => void openApp(), 2500); 
    
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [navigation, dot1, dot2, dot3]);

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.logoSection}>
            <Image
              accessibilityLabel="Logo Wra9i"
              resizeMode="contain"
              source={logo}
              style={styles.logo}
            />
            <View style={styles.branding}>
              <Text style={styles.brand}>Wra<Text style={styles.brandAccent}>9i</Text></Text>
              <Text style={styles.tagline}>
                Tous vos documents,{'\n'}toujours <Text style={styles.taglineAccent}>à jour.</Text>
              </Text>
            </View>
          </View>

          <View style={styles.illustrationContainer}>
            <Image 
              source={heroImage} 
              style={styles.heroImage} 
              resizeMode="contain" 
            />
          </View>

          <View style={styles.loadingSection}>
            <View style={styles.dotsContainer}>
              <Animated.View style={[styles.dot, { transform: [{ translateY: dot1 }] }]} />
              <Animated.View style={[styles.dot, { transform: [{ translateY: dot2 }] }]} />
              <Animated.View style={[styles.dot, { transform: [{ translateY: dot3 }] }]} />
            </View>
            <Text style={styles.loadingText}>Chargement...</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 30,
    paddingBottom: 16,
  },
  logoSection: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    width: '100%',
  },
  logo: {
    height: 200,
    width: '100%',
    marginBottom: 24,
  },
  branding: {
    alignItems: 'center',
    gap: 12,
  },
  brand: {
    color: colors.text,
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1.5,
  },
  brandAccent: {
    color: colors.secondary,
  },
  tagline: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
    fontWeight: '500',
  },
  taglineAccent: {
    color: colors.secondary,
  },
  illustrationContainer: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 24,
    marginTop: 32,
    marginBottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  loadingSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 16,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 20,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.secondary,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginTop: 16,
    fontWeight: '500',
  },
});
