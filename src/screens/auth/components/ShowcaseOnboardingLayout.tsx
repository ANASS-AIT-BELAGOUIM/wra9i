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

import { AppButton } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';

type Props = {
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
}: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={onSkip}
          style={styles.skip}
        >
          <Text style={styles.skipText}>Passer</Text>
        </Pressable>
        <Image
          accessibilityLabel={heroLabel}
          resizeMode="contain"
          source={heroImage}
          style={styles.image}
        />
        <View accessibilityLabel={`Étape ${activeDot} sur 3`} style={styles.dots}>
          {[1, 2, 3].map((dot) => (
            <View
              key={dot}
              style={[styles.dot, dot === activeDot && styles.dotActive]}
            />
          ))}
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>
            {title} <Text style={styles.highlight}>{highlight}</Text>
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        <AppButton onPress={onNext} size="large" title={nextLabel} />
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
    gap: spacing.lg,
    padding: spacing.lg,
  },
  skip: {
    alignSelf: 'flex-end',
    borderRadius: radii.round,
    padding: spacing.sm,
  },
  skipText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  image: {
    alignSelf: 'center',
    flex: 1,
    maxHeight: 340,
    minHeight: 240,
    width: '100%',
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  dot: {
    backgroundColor: colors.border,
    borderRadius: radii.round,
    height: 8,
    width: 8,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 28,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  highlight: {
    color: colors.secondary,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
});
