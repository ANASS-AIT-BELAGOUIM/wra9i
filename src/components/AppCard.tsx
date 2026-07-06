import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from 'react-native';

import { colors, radii, shadows, spacing } from '@/theme';

type AppCardProps = ViewProps & {
  onPress?: PressableProps['onPress'];
  padding?: 'none' | 'small' | 'medium' | 'large' | 'xlarge';
  style?: StyleProp<ViewStyle>;
  variant?: 'elevated' | 'outlined' | 'flat';
};

export function AppCard({
  children,
  onPress,
  padding = 'medium',
  style,
  variant = 'elevated',
  ...props
}: AppCardProps) {
  const cardStyle = [styles.card, styles[variant], styles[`padding_${padding}`], style];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [cardStyle, pressed && styles.pressed]}
        {...props}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
  },
  elevated: {
    ...shadows.card,
  },
  outlined: {
    borderColor: colors.border,
    borderWidth: 1.5,
  },
  flat: {
    backgroundColor: colors.backgroundSubtle,
  },
  padding_none: {
    padding: spacing.none,
  },
  padding_small: {
    padding: spacing.mdSm,
  },
  padding_medium: {
    padding: spacing.md,
  },
  padding_large: {
    padding: spacing.mdLg,
  },
  padding_xlarge: {
    padding: spacing.xl,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
});
