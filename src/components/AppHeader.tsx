import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type AppHeaderProps = {
  action?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  eyebrow?: string;
  onBack?: () => void;
  subtitle?: string;
  title: string;
};

export function AppHeader({
  action,
  containerStyle,
  eyebrow,
  onBack,
  subtitle,
  title,
}: AppHeaderProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      {onBack ? (
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
      ) : null}

      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.md,
    height: componentSizes.iconButton,
    justifyContent: 'center',
    width: componentSizes.iconButton,
  },
  backIcon: {
    color: colors.text,
    fontSize: 34,
    fontWeight: typography.weights.regular,
    lineHeight: 36,
    marginTop: -2,
  },
  pressed: {
    opacity: 0.7,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.sizes.overline,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.wide,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.title,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
