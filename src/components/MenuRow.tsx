import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

type MenuRowProps = {
  description?: string;
  icon: IconName;
  label: string;
  onPress?: () => void;
  value?: string;
  isDanger?: boolean;
};

export function MenuRow({
  description,
  icon,
  label,
  onPress,
  value,
  isDanger,
}: MenuRowProps) {
  const content = (
    <>
      <View style={[styles.icon, isDanger && styles.iconDanger]}>
        <Ionicons color={isDanger ? colors.danger : colors.primary} name={icon} size={20} />
      </View>
      <View style={styles.copy}>
        <Text style={[styles.label, isDanger && styles.labelDanger]}>{label}</Text>
        {description ? (
          <Text style={styles.description}>{description}</Text>
        ) : null}
      </View>
      {value ? <Text style={styles.value}>{value}</Text> : null}
      {onPress ? (
        <Ionicons color={colors.textDisabled} name="chevron-forward" size={18} />
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 72,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  pressed: {
    backgroundColor: colors.background,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  value: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    marginRight: spacing.xs,
  },
  iconDanger: {
    backgroundColor: colors.dangerSoft,
  },
  labelDanger: {
    color: colors.danger,
  },
});
