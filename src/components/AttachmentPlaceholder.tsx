import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { AppCard } from './AppCard';
import { colors, spacing, typography } from '@/theme';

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
    <AppCard style={styles.card} variant="outlined">
      <Ionicons color={colors.primary} name="document-outline" size={28} />
      <View style={styles.copy}>
        <Text style={styles.title}>{label}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <AppButton
        fullWidth={false}
        onPress={() => onChange(value ? undefined : placeholderValue)}
        size="small"
        title={value ? 'Retirer' : 'Ajouter'}
        variant="outline"
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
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
  },
});
