import { Ionicons } from '@expo/vector-icons';
import { Modal, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, radii, spacing, typography } from '@/theme';

type DeleteVehicleModalProps = {
  onCancel: () => void;
  onConfirm: () => void;
  vehicleName: string;
  visible: boolean;
};

export function DeleteVehicleModal({
  onCancel,
  onConfirm,
  vehicleName,
  visible,
}: DeleteVehicleModalProps) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons color={colors.danger} name="trash-outline" size={32} />
          </View>
          
          <Text style={styles.title}>Supprimer le véhicule</Text>
          
          <Text style={styles.description}>
            Êtes-vous sûr de vouloir supprimer{'\n'}
            <Text style={styles.bold}>{vehicleName}</Text> ?{'\n'}
            Cette action est irréversible.
          </Text>

          <View style={styles.actions}>
            <AppButton
              onPress={onCancel}
              style={styles.actionBtn}
              title="Annuler"
              variant="outline"
            />
            <AppButton
              onPress={onConfirm}
              style={styles.actionBtn}
              title="Supprimer"
              variant="danger"
              leftIcon={<Ionicons name="trash-outline" size={20} color={colors.white} />}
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
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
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
  bold: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  actionBtn: {
    flex: 1,
  },
});
