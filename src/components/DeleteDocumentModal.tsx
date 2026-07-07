import { Text, StyleSheet } from 'react-native';

import { AppConfirmModal } from './AppConfirmModal';
import { colors, typography } from '@/theme';

type DeleteDocumentModalProps = {
  documentName: string;
  onCancel: () => void;
  onConfirm: () => void;
  visible: boolean;
};

export function DeleteDocumentModal({
  documentName,
  onCancel,
  onConfirm,
  visible,
}: DeleteDocumentModalProps) {
  return (
    <AppConfirmModal
      visible={visible}
      title="Supprimer ce document ?"
      description={
        <>
          Cette action est irréversible. Le document{'\n'}
          <Text style={styles.bold}>"{documentName}"</Text> sera supprimé définitivement.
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
