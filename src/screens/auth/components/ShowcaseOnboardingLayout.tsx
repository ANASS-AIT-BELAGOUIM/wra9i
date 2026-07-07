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
import { Ionicons } from '@expo/vector-icons';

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
        <View>
          <View style={styles.imageContainer}>
            <Image
              accessibilityLabel={heroLabel}
              resizeMode="cover"
              source={heroImage}
              style={styles.image}
            />
          </View>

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
              {title}{'\n'}
              <Text style={styles.highlight}>{highlight}</Text>
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <AppButton 
            onPress={onNext} 
            size="large" 
            title={nextLabel} 
            rightIcon={<Ionicons name="arrow-forward" size={20} color={colors.white} />}
          />
          
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={onSkip}
            style={styles.skip}
          >
            <Text style={styles.skipText}>Passer</Text>
          </Pressable>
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
    justifyContent: 'space-between',
    paddingTop: 0,
    paddingBottom: spacing.xl,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 16 / 11,
    overflow: 'hidden',
    marginTop: 24,
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginBottom: 24,
  },
  dot: {
    backgroundColor: colors.border,
    borderRadius: radii.round,
    height: 8,
    width: 8,
  },
  dotActive: {
    backgroundColor: colors.primary,
    width: 24,
  },
  copy: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 32,
    paddingHorizontal: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    lineHeight: typography.lineHeights.largeTitle,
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
  actions: {
    gap: spacing.md,
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  skip: {
    paddingVertical: spacing.sm,
  },
  skipText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
});
