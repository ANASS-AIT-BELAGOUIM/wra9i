import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';

type ShowcaseOnboardingLayoutProps = {
  activeDot: 1 | 2 | 3;
  highlight: string;
  heroImage: ImageSourcePropType;
  heroLabel: string;
  nextLabel: string;
  onNext: () => void;
  onSkip: () => void;
  subtitle: string;
  title: string;
};

export function ShowcaseOnboardingLayout({
  activeDot,
  highlight,
  heroImage,
  heroLabel,
  nextLabel,
  onNext,
  onSkip,
  subtitle,
  title,
}: ShowcaseOnboardingLayoutProps) {
  const { height, width } = useWindowDimensions();
  const compact = height < 760;
  const heroHeight = Math.min(compact ? 260 : 340, width * 0.76);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        bounces={false}
        contentContainerStyle={[
          styles.content,
          compact ? styles.contentCompact : undefined,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityLabel={heroLabel}
          accessible
          resizeMode="contain"
          source={heroImage}
          style={[styles.heroImage, { height: heroHeight }]}
        />

        <View accessibilityLabel={`Étape ${activeDot} sur 3`} style={styles.indicators}>
          {[1, 2, 3].map((dot) => (
            <View
              key={dot}
              style={[styles.indicator, dot === activeDot && styles.indicatorActive]}
            />
          ))}
        </View>

        <View style={[styles.copy, compact && styles.copyCompact]}>
          <Text style={styles.title}>
            {title}
            {'\n'}
            <Text style={styles.titleAccent}>{highlight}</Text>
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityLabel={nextLabel}
            accessibilityRole="button"
            onPress={onNext}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.primaryButtonPressed,
            ]}
          >
            <Text style={styles.primaryButtonLabel}>{nextLabel}</Text>
            <Ionicons
              color={colors.white}
              name="arrow-forward-outline"
              size={28}
              style={styles.buttonArrow}
            />
          </Pressable>

          <Pressable
            accessibilityLabel="Passer l'introduction"
            accessibilityRole="button"
            hitSlop={8}
            onPress={onSkip}
            style={({ pressed }) => [
              styles.skipButton,
              pressed && styles.skipButtonPressed,
            ]}
          >
            <Text style={styles.skipLabel}>Passer</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.mdLg,
  },
  contentCompact: {
    paddingTop: spacing.sm,
  },
  heroImage: {
    alignSelf: 'center',
    marginHorizontal: -spacing.lg,
    width: '116%',
  },
  indicators: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginTop: spacing.mdSm,
  },
  indicator: {
    backgroundColor: '#DCE5F3',
    borderRadius: radii.round,
    height: 9,
    width: 9,
  },
  indicatorActive: {
    backgroundColor: colors.primary,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.mdLg,
    marginTop: spacing.xl,
  },
  copyCompact: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  title: {
    color: '#092F59',
    fontSize: 34,
    fontWeight: typography.weights.bold,
    letterSpacing: -0.8,
    lineHeight: 41,
    textAlign: 'center',
  },
  titleAccent: {
    color: '#22C579',
  },
  subtitle: {
    color: '#607A9D',
    fontSize: typography.sizes.body,
    lineHeight: 24,
    maxWidth: 520,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.md,
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#096BEE',
    borderRadius: radii.sm,
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    position: 'relative',
    ...shadows.card,
  },
  primaryButtonPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  primaryButtonLabel: {
    color: colors.white,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.semibold,
  },
  buttonArrow: {
    position: 'absolute',
    right: spacing.lg,
  },
  skipButton: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: radii.round,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.lg,
  },
  skipButtonPressed: {
    opacity: 0.6,
  },
  skipLabel: {
    color: '#607A9D',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
});
