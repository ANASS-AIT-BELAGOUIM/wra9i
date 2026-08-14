import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

type AddActionModalProps = {
  visible: boolean;
  onClose: () => void;
  onAddVehicle: () => void;
  onAddDocument: () => void;
};

export function AddActionModal({
  visible,
  onClose,
  onAddVehicle,
  onAddDocument,
}: AddActionModalProps) {
  return (
    <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.card} onPress={(e) => e.stopPropagation()}>
          <Text style={styles.title}>Que souhaitez-vous ajouter ?</Text>

          <View style={styles.options}>
            <Pressable
              style={styles.optionItem}
              onPress={() => {
                onClose();
                onAddVehicle();
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="car-sport" size={24} color={colors.primary} />
              </View>
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>Ajouter un véhicule</Text>
                <Text style={styles.optionSub}>Enregistrer une nouvelle voiture</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            <Pressable
              style={styles.optionItem}
              onPress={() => {
                onClose();
                onAddDocument();
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: colors.successSoft }]}>
                <Ionicons name="document-text" size={24} color={colors.success} />
              </View>
              <View style={styles.optionCopy}>
                <Text style={styles.optionTitle}>Ajouter un document</Text>
                <Text style={styles.optionSub}>Assurance, visite technique...</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </Pressable>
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
    backgroundColor: colors.white,
    borderRadius: radii.card,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 360,
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  options: {
    gap: spacing.sm,
    width: '100%',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    gap: spacing.md,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCopy: {
    flex: 1,
  },
  optionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  optionSub: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  closeBtn: {
    alignSelf: 'center',
    padding: spacing.xs,
    marginTop: spacing.xs,
  },
});
