import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type AppButtonProps = {
  title: string;
  onPress: NonNullable<PressableProps['onPress']>;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  loading?: boolean;
  rightIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
};

export function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  fullWidth = true,
  leftIcon,
  loading = false,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const isLightVariant = variant === 'outline' || variant === 'ghost';
  const indicatorColor = isLightVariant ? colors.primary : colors.white;

  // Define gradients
  const getGradientColors = (): readonly [string, string, ...string[]] | null => {
    if (isDisabled) return null;
    if (variant === 'primary') return [colors.primaryGradientStart, colors.primaryGradientEnd];
    if (variant === 'secondary') return [colors.secondary, colors.secondaryDark];
    if (variant === 'danger') return [colors.danger, '#C53030']; // Darker shade of red
    return null;
  };

  const gradientColors = getGradientColors();

  const renderContent = () => (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator color={indicatorColor} />
      ) : (
        <>
          {leftIcon}
          <Text
            style={[
              styles.label,
              isLightVariant && styles.lightLabel,
              size === 'small' && styles.smallLabel,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {rightIcon}
        </>
      )}
    </View>
  );

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        !gradientColors && styles[variant],
        !gradientColors && styles[`size_${size}`],
        style,
      ]}
    >
      {gradientColors ? (
        <LinearGradient
          colors={gradientColors}
          end={{ x: 1, y: 0 }}
          start={{ x: 0, y: 0 }}
          style={[styles.gradient, styles[`size_${size}`]]}
        >
          {renderContent()}
        </LinearGradient>
      ) : (
        renderContent()
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radii.button,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  gradient: {
    alignItems: 'center',
    borderRadius: radii.button,
    justifyContent: 'center',
    width: '100%',
  },
  fullWidth: {
    width: '100%',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
  },
  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  ghost: {
    backgroundColor: colors.primarySoft,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  size_small: {
    minHeight: componentSizes.buttonSmall,
    paddingHorizontal: spacing.md,
  },
  size_medium: {
    minHeight: componentSizes.button,
    paddingHorizontal: spacing.lg,
  },
  size_large: {
    minHeight: componentSizes.buttonLarge,
    paddingHorizontal: spacing.xl,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  disabled: {
    opacity: 0.5,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    flexShrink: 1,
  },
  label: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  lightLabel: {
    color: colors.primary,
  },
  smallLabel: {
    fontSize: typography.sizes.small,
  },
});
