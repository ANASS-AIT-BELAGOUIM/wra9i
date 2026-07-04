import type { ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppButton } from './AppButton';
import { AppCard } from './AppCard';
import { colors, radii, spacing, typography } from '@/theme';

type EmptyStateProps = {
  actionLabel?: string;
  contained?: boolean;
  description: string;
  icon?: ReactNode;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
  title: string;
};

export function EmptyState({
  actionLabel,
  contained = true,
  description,
  icon,
  onAction,
  style,
  title,
}: EmptyStateProps) {
  const content = (
    <>
      <View style={styles.iconContainer}>
        {icon ?? <Text style={styles.fallbackIcon}>○</Text>}
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {actionLabel && onAction ? (
        <AppButton
          fullWidth={false}
          onPress={onAction}
          size="small"
          style={styles.action}
          title={actionLabel}
        />
      ) : null}
    </>
  );

  if (contained) {
    return (
      <AppCard
        accessibilityLabel={`${title}. ${description}`}
        padding="large"
        style={[styles.container, style]}
        variant="flat"
      >
        {content}
      </AppCard>
    );
  }

  return (
    <View accessibilityLabel={`${title}. ${description}`} style={[styles.container, style]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    paddingVertical: spacing.xl,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  fallbackIcon: {
    color: colors.primary,
    fontSize: 38,
    fontWeight: typography.weights.semibold,
    lineHeight: 42,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: 320,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.heading,
    textAlign: 'center',
  },
  description: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
  action: {
    minWidth: 160,
  },
});
