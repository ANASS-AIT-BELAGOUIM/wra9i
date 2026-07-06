import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const logoMark = require('../../assets/images/splash-logo-mark-v2.png');
const cityScene = require('../../assets/images/splash-city-road-v3.png');

export function SplashScreen({ navigation }: Props) {
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;
  const sceneTranslateY = useRef(new Animated.Value(18)).current;
  const { height, width } = useWindowDimensions();
  const compact = height < 760;
  const logoSize = Math.min(width * 0.55, compact ? 170 : 215);
  const sceneHeight = Math.min(height * 0.42, compact ? 300 : 360);
  const sceneImageWidth = width;
  const sceneImageHeight = sceneImageWidth * (1856 / 852);
  const sceneOffset = -(width * (compact ? 0.84 : 0.72));
  const sceneLeft = (width - sceneImageWidth) / 2;

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(opacity, {
        duration: 650,
        easing: Easing.out(Easing.cubic),
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        damping: 14,
        mass: 0.8,
        stiffness: 105,
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(sceneTranslateY, {
        delay: 180,
        duration: 720,
        easing: Easing.out(Easing.cubic),
        toValue: 0,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    const timeout = setTimeout(() => {
      void AsyncStorage.getItem('@wra9i:onboarding-complete').then((completed) => {
        if (completed === 'true') {
          navigation.replace('MainTabs', { screen: 'Dashboard' });
        } else {
          navigation.replace('Onboarding1');
        }
      });
    }, 2400);

    return () => {
      animation.stop();
      clearTimeout(timeout);
    };
  }, [navigation, opacity, scale, sceneTranslateY]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.content, { opacity }]}>
        <View style={[styles.brandSection, compact && styles.brandSectionCompact]}>
          <DecorativeIcons />

          <Animated.Image
            accessibilityLabel="Logo de Wra9i"
            accessible
            resizeMode="contain"
            source={logoMark}
            style={{
              height: logoSize,
              transform: [{ scale }],
              width: logoSize,
            }}
          />

          <View accessibilityLabel="Wra9i" accessible style={styles.wordmark}>
            <Text style={styles.wordmarkPrimary}>Wra</Text>
            <Text style={styles.wordmarkAccent}>9i</Text>
          </View>

          <Text style={styles.tagline}>
            Tous vos documents,{'\n'}toujours{' '}
            <Text style={styles.taglineAccent}>à jour</Text>.
          </Text>
        </View>

        <Animated.View
          style={[
            styles.sceneWindow,
            {
              height: sceneHeight,
              transform: [{ translateY: sceneTranslateY }],
            },
          ]}
        >
          <Animated.Image
            accessibilityLabel="Voiture sur une avenue bordée d'arbres devant une ville"
            accessible
            resizeMode="stretch"
            source={cityScene}
            style={[
              styles.sceneImage,
              {
                height: sceneImageHeight,
                left: sceneLeft,
                top: sceneOffset,
                width: sceneImageWidth,
              },
            ]}
          />

          <LoadingDots />
        </Animated.View>
      </Animated.View>
    </SafeAreaView>
  );
}

function LoadingDots() {
  const animations = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const bounce = (value: Animated.Value) =>
      Animated.sequence([
        Animated.timing(value, {
          duration: 260,
          easing: Easing.out(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          duration: 260,
          easing: Easing.in(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]);

    const animation = Animated.loop(
      Animated.sequence([
        Animated.stagger(130, animations.map(bounce)),
        Animated.delay(260),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [animations]);

  return (
    <View
      accessibilityLabel="Chargement en cours"
      accessibilityLiveRegion="polite"
      style={styles.loadingDots}
    >
      {animations.map((value, index) => (
        <Animated.View
          key={index}
          style={[
            styles.loadingDot,
            {
              opacity: value.interpolate({
                inputRange: [0, 1],
                outputRange: [0.45, 1],
              }),
              transform: [
                {
                  translateY: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -9],
                  }),
                },
                {
                  scale: value.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.82, 1.12],
                  }),
                },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
}

function DecorativeIcons() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Ionicons
        color="#B8CCF3"
        name="document-text-outline"
        size={29}
        style={[styles.decoration, styles.documentLeft]}
      />
      <Ionicons
        color="#B8CCF3"
        name="document-text-outline"
        size={34}
        style={[styles.decoration, styles.documentRight]}
      />
      <Ionicons
        color="#B8CCF3"
        name="car-sport-outline"
        size={33}
        style={[styles.decoration, styles.carLeft]}
      />
      <Ionicons
        color="#B8CCF3"
        name="calendar-outline"
        size={31}
        style={[styles.decoration, styles.calendarRight]}
      />
      <View style={[styles.tinyDot, styles.dotOne]} />
      <View style={[styles.tinyDot, styles.dotTwo]} />
      <View style={[styles.tinyRing, styles.ringOne]} />
      <View style={[styles.tinyRing, styles.ringTwo]} />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  content: {
    flex: 1,
    overflow: 'hidden',
  },
  brandSection: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
    minHeight: 365,
    paddingBottom: spacing.lg,
    position: 'relative',
  },
  brandSectionCompact: {
    minHeight: 285,
    paddingBottom: spacing.md,
  },
  wordmark: {
    alignItems: 'baseline',
    flexDirection: 'row',
    marginTop: -spacing.mdLg,
  },
  wordmarkPrimary: {
    color: '#07325F',
    fontSize: 58,
    fontWeight: typography.weights.bold,
    letterSpacing: -2.4,
    lineHeight: 65,
  },
  wordmarkAccent: {
    color: '#18BF73',
    fontSize: 58,
    fontWeight: typography.weights.bold,
    letterSpacing: -2.4,
    lineHeight: 65,
  },
  tagline: {
    color: '#173D68',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.medium,
    lineHeight: 26,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  taglineAccent: {
    color: '#18BF73',
  },
  sceneWindow: {
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  sceneImage: {
    position: 'absolute',
  },
  loadingDots: {
    alignItems: 'center',
    bottom: spacing.md,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  loadingDot: {
    backgroundColor: colors.secondary,
    borderRadius: 99,
    height: 11,
    width: 11,
  },
  decoration: {
    opacity: 0.9,
    position: 'absolute',
  },
  documentLeft: {
    left: '13%',
    top: '29%',
    transform: [{ rotate: '-14deg' }],
  },
  documentRight: {
    right: '13%',
    top: '15%',
    transform: [{ rotate: '10deg' }],
  },
  carLeft: {
    left: '11%',
    top: '67%',
  },
  calendarRight: {
    right: '11%',
    top: '58%',
  },
  tinyDot: {
    backgroundColor: '#A8E4D3',
    borderRadius: 99,
    height: 7,
    position: 'absolute',
    width: 7,
  },
  dotOne: {
    left: '31%',
    top: '17%',
  },
  dotTwo: {
    bottom: '12%',
    right: '19%',
  },
  tinyRing: {
    borderColor: '#B8CCF3',
    borderRadius: 99,
    borderWidth: 2,
    height: 9,
    position: 'absolute',
    width: 9,
  },
  ringOne: {
    right: '29%',
    top: '17%',
  },
  ringTwo: {
    left: '10%',
    top: '50%',
  },
});
