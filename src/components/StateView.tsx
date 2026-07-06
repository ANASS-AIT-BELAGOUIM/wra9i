import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';

import { AppButton } from './AppButton';
import { AppCard } from './AppCard';
import { colors, radii, spacing, typography } from '@/theme';

type StateViewProps = {
  actionLabel?: string;
  description: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  illustration?: ImageSourcePropType;
  loading?: boolean;
  onAction?: () => void;
  title: string;
  tone?: 'default' | 'error' | 'success';
};

export function StateView({
  actionLabel,
  description,
  icon = 'information-circle-outline',
  illustration,
  loading = false,
  onAction,
  title,
  tone = 'default',
}: StateViewProps) {
  const color =
    tone === 'error'
      ? colors.danger
      : tone === 'success'
        ? colors.success
        : colors.primary;

  return (
    <AppCard style={styles.card}>
      <View
        style={[
          styles.visual,
          tone === 'error'
            ? styles.visualError
            : tone === 'success'
              ? styles.visualSuccess
              : styles.visualDefault,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : illustration ? (
          <Image resizeMode="contain" source={illustration} style={styles.image} />
        ) : (
          <Ionicons color={color} name={icon} size={48} />
        )}
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {actionLabel && onAction ? (
        <AppButton
          fullWidth={false}
          onPress={onAction}
          title={actionLabel}
          variant={tone === 'error' ? 'danger' : 'primary'}
        />
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 260,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  visual: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 104,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 104,
  },
  visualDefault: {
    backgroundColor: colors.primarySoft,
  },
  visualError: {
    backgroundColor: colors.dangerSoft,
  },
  visualSuccess: {
    backgroundColor: colors.successSoft,
  },
  image: {
    height: '100%',
    width: '100%',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 340,
    textAlign: 'center',
  },
});
