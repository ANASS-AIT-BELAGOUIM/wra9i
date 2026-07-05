import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Loading'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export function LoadingScreen({ navigation }: Props) {
  const rotation = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spinnerAnimation = Animated.loop(
      Animated.timing(rotation, {
        duration: 900,
        easing: Easing.linear,
        toValue: 1,
        useNativeDriver: true,
      }),
    );
    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          duration: 700,
          easing: Easing.inOut(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );

    spinnerAnimation.start();
    pulseAnimation.start();

    const timeout = setTimeout(() => {
      navigation.replace('MainTabs', { screen: 'Dashboard' });
    }, 2000);

    return () => {
      clearTimeout(timeout);
      spinnerAnimation.stop();
      pulseAnimation.stop();
    };
  }, [navigation, pulse, rotation]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView
      accessibilityLabel="Chargement en cours"
      accessibilityLiveRegion="polite"
      accessibilityState={{ busy: true }}
      style={styles.safeArea}
    >
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.iconGlow,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.72, 1],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.96, 1.04],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.iconCard}>
            <Ionicons color="#6938EF" name="car-sport" size={55} />
            <View style={styles.bellBadge}>
              <Ionicons color="#6938EF" name="notifications" size={23} />
            </View>
          </View>
        </Animated.View>

        <Text style={styles.title}>Chargement en cours...</Text>
        <Text style={styles.description}>
          Veuillez patienter pendant que nous{'\n'}récupérons vos données.
        </Text>

        <Animated.View style={[styles.spinner, { transform: [{ rotate: spin }] }]} />
      </View>

      <LoadingTabBar />
    </SafeAreaView>
  );
}

function LoadingTabBar() {
  return (
    <View pointerEvents="none" style={styles.tabBar}>
      <TabItem icon="home-outline" label="Accueil" />
      <TabItem icon="car-sport-outline" label="Véhicules" />
      <View style={styles.addTab}>
        <View style={styles.addButton}>
          <Ionicons color={colors.white} name="add" size={36} />
        </View>
        <Text style={styles.tabLabel}>Ajouter</Text>
      </View>
      <TabItem icon="document-text-outline" label="Documents" />
      <TabItem active icon="person-outline" label="Profil" />
    </View>
  );
}

function TabItem({
  active = false,
  icon,
  label,
}: {
  active?: boolean;
  icon: IoniconName;
  label: string;
}) {
  const color = active ? '#6938EF' : '#6D6C9B';

  return (
    <View style={styles.tabItem}>
      <Ionicons color={color} name={icon} size={24} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxxl,
    paddingHorizontal: spacing.lg,
  },
  iconGlow: {
    alignItems: 'center',
    backgroundColor: '#F2EDFF',
    borderRadius: radii.round,
    height: 150,
    justifyContent: 'center',
    marginBottom: spacing.xl,
    width: 150,
  },
  iconCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DCCFFF',
    borderRadius: radii.lg,
    borderWidth: 1.5,
    height: 92,
    justifyContent: 'center',
    position: 'relative',
    width: 92,
    ...shadows.soft,
  },
  bellBadge: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 34,
    justifyContent: 'center',
    position: 'absolute',
    right: -10,
    top: -13,
    width: 34,
    ...shadows.soft,
  },
  title: {
    color: '#111C74',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: '#66639A',
    fontSize: typography.sizes.body,
    lineHeight: 24,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  spinner: {
    borderColor: '#6938EF',
    borderRadius: radii.round,
    borderRightColor: '#E7E0FF',
    borderWidth: 5,
    height: 54,
    marginTop: spacing.xl,
    width: 54,
  },
  tabBar: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: '#F0F0F6',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 78,
    paddingBottom: spacing.xs,
    ...shadows.soft,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    color: '#6D6C9B',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  tabLabelActive: {
    color: '#6938EF',
  },
  addTab: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 5,
    height: 60,
    justifyContent: 'center',
    marginTop: -22,
    width: 60,
    ...shadows.floating,
  },
});
