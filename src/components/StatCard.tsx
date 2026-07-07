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

import { AppCard } from './AppCard';
import { colors, radii, spacing, typography } from '@/theme';

type StatCardAccent = 'primary' | 'secondary' | 'warning' | 'danger';

type StatCardProps = {
  accent?: StatCardAccent;
  actionLabel?: string;
  helperText?: string;
  icon?: ReactNode;
  label: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  trend?: string;
  value: string | number;
};

const accentColors: Record<StatCardAccent, { foreground: string; background: string }> = {
  primary: { foreground: colors.primary, background: colors.primarySoft },
  secondary: { foreground: colors.secondary, background: colors.secondarySoft },
  warning: { foreground: colors.warning, background: colors.warningSoft },
  danger: { foreground: colors.danger, background: colors.dangerSoft },
};

export function StatCard({
  accent = 'primary',
  actionLabel,
  helperText,
  icon,
  label,
  onPress,
  style,
  trend,
  value,
}: StatCardProps) {
  const accentColor = accentColors[accent];

  return (
    <AppCard
      accessibilityLabel={`${label} : ${value}`}
      onPress={onPress}
      padding="medium"
      style={[styles.card, style]}
      variant="elevated"
    >
      {/* Top row: icon circle + label & value */}
      <View style={styles.topRow}>
        {icon ? (
          <View style={[styles.iconCircle, { backgroundColor: accentColor.background }]}>
            {icon}
          </View>
        ) : null}
        <View style={styles.textBlock}>
          <Text numberOfLines={1} style={styles.label}>{label}</Text>
          <Text numberOfLines={1} style={[styles.value, { color: accent === 'primary' ? colors.text : accentColor.foreground }]}>
            {value}
          </Text>
        </View>
      </View>

      {/* Optional trend / helper */}
      {trend || helperText ? (
        <View style={styles.footer}>
          {trend ? (
            <Text style={[styles.trend, { color: accentColor.foreground }]}>{trend}</Text>
          ) : null}
          {helperText ? (
            <Text numberOfLines={1} style={styles.helper}>
              {helperText}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Action link at bottom */}
      {actionLabel && onPress ? (
        <View style={styles.actionRow}>
          <Text style={styles.actionText}>{actionLabel}</Text>
          <Ionicons color={colors.textSecondary} name="chevron-forward" size={14} />
        </View>
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    gap: spacing.mdSm,
    minWidth: 140,
    borderRadius: radii.card,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  iconCircle: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  value: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  trend: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  helper: {
    color: colors.textMuted,
    flex: 1,
    fontSize: typography.sizes.caption,
  },
  actionRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.mdSm,
  },
  actionText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
});
