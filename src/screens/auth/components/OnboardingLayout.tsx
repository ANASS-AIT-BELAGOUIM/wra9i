import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';

const logo = require('../../../assets/images/splash-logo-mark-v2.png');

type OnboardingLayoutProps = {
  illustrationImage?: ImageSourcePropType;
  illustrationLabel: string;
  illustrationSymbol?: string;
  nextLabel?: string;
  onNext: () => void;
  onSkip: () => void;
  step: 1 | 2 | 3;
  subtitle: string;
  title: string;
};

export function OnboardingLayout({
  illustrationImage,
  illustrationLabel,
  illustrationSymbol,
  nextLabel = 'Suivant',
  onNext,
  onSkip,
  step,
  subtitle,
  title,
}: OnboardingLayoutProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <Image
            accessibilityLabel="Logo Wra9i"
            resizeMode="contain"
            source={logo}
            style={styles.brandLogo}
          />
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={onSkip}
            style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}
          >
            <Text style={styles.skipLabel}>Passer</Text>
          </Pressable>
        </View>

        <AppCard
          accessibilityLabel={illustrationLabel}
          padding="none"
          style={[
            styles.illustration,
            illustrationImage ? styles.illustrationImageCard : undefined,
          ]}
          variant="flat"
        >
          {illustrationImage ? (
            <Image
              accessibilityLabel={illustrationLabel}
              resizeMode="contain"
              source={illustrationImage}
              style={styles.illustrationImage}
            />
          ) : (
            <>
              <View style={[styles.decorativeCircle, styles.circleTop]} />
              <View style={[styles.decorativeCircle, styles.circleBottom]} />
              <View style={styles.symbolContainer}>
                <Text style={styles.symbol}>{illustrationSymbol}</Text>
              </View>
              <Text style={styles.illustrationLabel}>{illustrationLabel}</Text>
            </>
          )}
        </AppCard>

        <View style={styles.bottomContent}>
          <View style={styles.copy}>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View accessibilityLabel={`Étape ${step} sur 3`} style={styles.indicators}>
            {[1, 2, 3].map((item) => (
              <View
                key={item}
                style={[
                  styles.indicator,
                  item === step && styles.indicatorActive,
                  item < step && styles.indicatorComplete,
                ]}
              />
            ))}
          </View>

          <AppButton onPress={onNext} size="large" title={nextLabel} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.mdLg,
    minHeight: 42,
  },
  brandLogo: {
    height: 42,
    width: 58,
  },
  skipButton: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  skipLabel: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.65,
  },
  illustration: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    flex: 1,
    justifyContent: 'center',
    maxHeight: 330,
    minHeight: 250,
    overflow: 'hidden',
    position: 'relative',
  },
  illustrationImage: {
    backgroundColor: colors.white,
    height: '100%',
    width: '100%',
  },
  illustrationImageCard: {
    backgroundColor: colors.white,
  },
  decorativeCircle: {
    borderRadius: radii.round,
    position: 'absolute',
  },
  circleTop: {
    backgroundColor: colors.secondarySoft,
    height: 150,
    right: -45,
    top: -40,
    width: 150,
  },
  circleBottom: {
    backgroundColor: colors.surface,
    bottom: -55,
    height: 170,
    left: -50,
    opacity: 0.65,
    width: 170,
  },
  symbolContainer: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    height: 126,
    justifyContent: 'center',
    width: 126,
  },
  symbol: {
    fontSize: 58,
    lineHeight: 68,
  },
  illustrationLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
    marginTop: spacing.md,
  },
  bottomContent: {
    gap: spacing.lg,
    paddingTop: spacing.xl,
  },
  copy: {
    gap: spacing.mdSm,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
    lineHeight: typography.lineHeights.largeTitle,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  indicators: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  indicator: {
    backgroundColor: colors.border,
    borderRadius: radii.round,
    height: 7,
    width: 22,
  },
  indicatorActive: {
    backgroundColor: colors.primary,
    width: 38,
  },
  indicatorComplete: {
    backgroundColor: colors.secondary,
  },
});
