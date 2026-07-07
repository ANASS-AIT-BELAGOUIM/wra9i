import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

type AttachmentPlaceholderProps = {
  description?: string;
  label: string;
  onChange: (value?: string) => void;
  placeholderValue: string;
  value?: string;
};

export function AttachmentPlaceholder({
  description = 'Taille max 5Mo',
  label,
  onChange,
  placeholderValue,
  value,
}: AttachmentPlaceholderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => onChange(value ? undefined : placeholderValue)}
        style={({ pressed }) => [
          styles.card,
          value ? styles.cardFilled : styles.cardDashed,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconContainer, value && styles.iconContainerFilled]}>
          <Ionicons
            color={value ? colors.white : colors.primary}
            name={value ? 'document-text-outline' : 'cloud-upload-outline'}
            size={28}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, value && styles.titleFilled]}>
            {value ? value : 'Ajouter un fichier'}
          </Text>
          {!value && <Text style={styles.description}>{description}</Text>}
        </View>
        {value && (
          <View style={styles.removeIconWrap}>
            <Ionicons name="close-circle" size={24} color={colors.textSecondary} />
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    padding: spacing.xl,
    flexDirection: 'column',
    gap: spacing.sm,
  },
  cardDashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: '#f8fafc',
  },
  cardFilled: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors.primarySoft,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    padding: spacing.md,
    justifyContent: 'flex-start',
  },
  pressed: {
    opacity: 0.8,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e0ebff',
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  iconContainerFilled: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: radii.sm,
  },
  copy: {
    alignItems: 'center',
  },
  title: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  titleFilled: {
    color: colors.text,
    marginLeft: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  removeIconWrap: {
    flex: 1,
    alignItems: 'flex-end',
  },
});
