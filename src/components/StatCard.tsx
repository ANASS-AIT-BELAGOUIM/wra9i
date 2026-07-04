import type { ReactNode } from 'react';
import {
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
      <View style={styles.topRow}>
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
        {icon ? (
          <View style={[styles.icon, { backgroundColor: accentColor.background }]}>{icon}</View>
        ) : null}
      </View>

      <Text style={styles.value}>{value}</Text>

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
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flexGrow: 1,
    gap: spacing.mdSm,
    minWidth: 148,
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  label: {
    color: colors.textMuted,
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  icon: {
    alignItems: 'center',
    borderRadius: radii.sm,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
    lineHeight: typography.lineHeights.title,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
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
});
