import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { AppCard } from './AppCard';
import { colors, radii, spacing, typography } from '@/theme';

type AttachmentPlaceholderProps = {
  description: string;
  label: string;
  onChange: (value?: string) => void;
  placeholderValue: string;
  value?: string;
};

export function AttachmentPlaceholder({
  description,
  label,
  onChange,
  placeholderValue,
  value,
}: AttachmentPlaceholderProps) {
  return (
    <AppCard style={[styles.card, value ? styles.cardFilled : styles.cardDashed]} variant="outlined">
      <View style={[styles.iconContainer, value && styles.iconContainerFilled]}>
        <Ionicons color={value ? colors.secondary : colors.primary} name="document-outline" size={24} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>{label}</Text>
        <Text numberOfLines={2} style={styles.description}>{description}</Text>
      </View>
      <AppButton
        fullWidth={false}
        onPress={() => onChange(value ? undefined : placeholderValue)}
        size="small"
        title={value ? 'Retirer' : 'Ajouter'}
        variant={value ? 'outline' : 'ghost'}
        style={styles.actionBtn}
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  cardDashed: {
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.backgroundSubtle,
  },
  cardFilled: {
    borderColor: colors.secondarySoft,
    backgroundColor: colors.secondarySoft,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  iconContainerFilled: {
    backgroundColor: colors.white,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
  actionBtn: {
    minWidth: 84,
  },
});
