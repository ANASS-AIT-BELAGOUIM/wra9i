import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, spacing, typography } from '@/theme';

type PasswordToggleProps = {
  onPress: () => void;
  visible: boolean;
};

export function PasswordToggle({ onPress, visible }: PasswordToggleProps) {
  const label = visible ? 'Masquer' : 'Afficher';

  return (
    <Pressable
      accessibilityLabel={`${label} le mot de passe`}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingLeft: spacing.sm,
    paddingVertical: spacing.sm,
  },
  label: {
    color: colors.primary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.6,
  },
});
