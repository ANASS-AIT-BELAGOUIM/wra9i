import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, radii, spacing, typography } from '@/theme';

type AppConfirmModalProps = {
  cancelText?: string;
  confirmButtonVariant?: 'primary' | 'secondary' | 'danger' | 'outline';
  confirmIcon?: React.ComponentProps<typeof Ionicons>['name'];
  confirmText?: string;
  description: ReactNode;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
  iconColor?: string;
  iconBackgroundColor?: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
  visible: boolean;
};

export function AppConfirmModal({
  cancelText = 'Annuler',
  confirmButtonVariant = 'primary',
  confirmIcon,
  confirmText = 'Confirmer',
  description,
  iconName,
  iconColor = colors.primary,
  iconBackgroundColor = colors.primarySoft,
  onCancel,
  onConfirm,
  title,
  visible,
}: AppConfirmModalProps) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          {iconName ? (
            <View style={[styles.iconContainer, { backgroundColor: iconBackgroundColor }]}>
              <Ionicons color={iconColor} name={iconName} size={32} />
            </View>
          ) : null}
          
          <Text style={styles.title}>{title}</Text>
          
          <Text style={styles.description}>{description}</Text>

          <View style={styles.actions}>
            <AppButton
              onPress={onConfirm}
              style={styles.actionBtn}
              title={confirmText}
              variant={confirmButtonVariant}
              leftIcon={confirmIcon ? <Ionicons name={confirmIcon} size={20} color={colors.white} /> : undefined}
            />
            <AppButton
              onPress={onCancel}
              style={styles.actionBtn}
              title={cancelText}
              variant="outline"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 64,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 64,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: 24,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'column',
    gap: spacing.sm,
    width: '100%',
  },
  actionBtn: {
    width: '100%',
  },
});
