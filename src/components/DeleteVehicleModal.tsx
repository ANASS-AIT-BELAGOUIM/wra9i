import { Text, StyleSheet } from 'react-native';

import { AppConfirmModal } from './AppConfirmModal';
import { colors, typography } from '@/theme';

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
    <AppConfirmModal
      visible={visible}
      title="Supprimer le véhicule"
      description={
        <>
          Êtes-vous sûr de vouloir supprimer{'\n'}
          <Text style={styles.bold}>{vehicleName}</Text> ?{'\n'}
          Cette action est irréversible.
        </>
      }
      iconName="trash-outline"
      iconColor={colors.danger}
      iconBackgroundColor={colors.dangerSoft}
      confirmText="Supprimer"
      confirmButtonVariant="danger"
      confirmIcon="trash-outline"
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  );
}

const styles = StyleSheet.create({
  bold: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
});
