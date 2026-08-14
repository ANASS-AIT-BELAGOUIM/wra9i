import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, radii, spacing, typography } from '@/theme';

type VehicleOptionsModalProps = {
  visible: boolean;
  vehicleName: string;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
};

export function VehicleOptionsModal({
  visible,
  vehicleName,
  onEdit,
  onDelete,
  onClose,
}: VehicleOptionsModalProps) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <Text style={styles.title}>Options du véhicule</Text>
            <Text style={styles.subtitle} numberOfLines={1}>{vehicleName}</Text>
          </View>

          <View style={styles.options}>
            <AppButton
              onPress={() => {
                onClose();
                onEdit();
              }}
              title="Modifier"
              variant="outline"
              leftIcon={<Ionicons name="pencil-outline" size={20} color={colors.primary} />}
              style={styles.optionBtn}
            />

            <AppButton
              onPress={() => {
                onClose();
                onDelete();
              }}
              title="Supprimer"
              variant="danger"
              leftIcon={<Ionicons name="trash-outline" size={20} color={colors.white} />}
              style={styles.optionBtn}
            />

            <AppButton
              onPress={onClose}
              title="Annuler"
              variant="ghost"
              style={styles.cancelBtn}
              textStyle={styles.cancelBtnText}
            />
          </View>
        </Pressable>
      </Pressable>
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
    borderRadius: radii.card,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 340,
    gap: spacing.md,
  },
  header: {
    alignItems: 'center',
    gap: 4,
    width: '100%',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  options: {
    gap: spacing.sm,
    width: '100%',
  },
  optionBtn: {
    width: '100%',
  },
  cancelBtn: {
    width: '100%',
    marginTop: spacing.xs,
  },
  cancelBtnText: {
    color: colors.textSecondary,
  },
});
