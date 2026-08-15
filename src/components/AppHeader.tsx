import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, componentSizes, radii, shadows, spacing, typography } from '@/theme';

type AppHeaderProps = {
  action?: ReactNode;
  leftAction?: ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  eyebrow?: string;
  onBack?: () => void;
  subtitle?: string;
  title: string;
  align?: 'left' | 'center';
};

export function AppHeader({
  action,
  leftAction,
  containerStyle,
  eyebrow,
  onBack,
  subtitle,
  title,
  align = 'left',
}: AppHeaderProps) {
  const isCentered = align === 'center';

  return (
    <View style={[styles.container, containerStyle]}>
      {leftAction ? (
        <View style={styles.leftBtnWrapper}>{leftAction}</View>
      ) : onBack ? (
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [
            styles.backButton,
            isCentered && styles.backButtonAbsolute,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.textSecondary} name="chevron-back" size={22} />
        </Pressable>
      ) : isCentered ? null : (
        <View style={styles.placeholderBtn} />
      )}
      
      <View
        pointerEvents={isCentered ? 'box-none' : 'auto'}
        style={[styles.copy, isCentered && styles.copyCentered, onBack && !isCentered && styles.copyPaddingLeft]}
      >
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={[styles.title, isCentered && styles.titleCentered]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, isCentered && styles.subtitleCentered]}>{subtitle}</Text> : null}
      </View>

      {action ? (
        <View style={[styles.action, isCentered && styles.actionAbsolute]}>
          {action}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    minHeight: 56,
    paddingVertical: spacing.xs,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
    height: componentSizes.iconButton,
    justifyContent: 'center',
    width: componentSizes.iconButton,
    ...shadows.soft,
  },
  backButtonAbsolute: {
    position: 'absolute',
    left: 0,
    zIndex: 10,
  },
  placeholderBtn: {
    width: componentSizes.iconButton,
  },
  leftBtnWrapper: {
    height: componentSizes.iconButton,
    width: componentSizes.iconButton,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  copyCentered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 56, // Avoid overlapping with absolute buttons
  },
  copyPaddingLeft: {
    paddingLeft: spacing.xs,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.sizes.caption,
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
  titleCentered: {
    textAlign: 'center',
    fontSize: typography.sizes.titleL,
    lineHeight: typography.lineHeights.titleL,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  subtitleCentered: {
    textAlign: 'center',
  },
  action: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionAbsolute: {
    position: 'absolute',
    right: 0,
    zIndex: 10,
  },
});
