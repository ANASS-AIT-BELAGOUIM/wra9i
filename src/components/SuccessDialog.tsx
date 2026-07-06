import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, radii, shadows, spacing, typography } from '@/theme';

type SuccessDialogProps = {
  actionLabel?: string;
  description: string;
  onClose: () => void;
  title: string;
  visible: boolean;
};

export function SuccessDialog({
  actionLabel = 'Continuer',
  description,
  onClose,
  title,
  visible,
}: SuccessDialogProps) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.dialog}>
          <View style={styles.icon}>
            <Ionicons
              color={colors.success}
              name="checkmark-circle"
              size={48}
            />
          </View>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.description}>{description}</Text>
          <AppButton onPress={onClose} title={actionLabel} style={styles.button} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.xl, // 24px corner radius
    gap: spacing.md,
    maxWidth: 420,
    padding: spacing.xl, // Generous xlarge padding
    width: '100%',
    ...shadows.floating,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: radii.round,
    height: 88,
    justifyContent: 'center',
    width: 88,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  button: {
    width: '100%',
  },
});
