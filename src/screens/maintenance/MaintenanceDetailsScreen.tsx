import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader, AppCard, Screen, LicensePlate, DeleteDocumentModal } from '@/components';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { VehicleType } from '@/types/models';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';
import { useState } from 'react';

type Props = NativeStackScreenProps<RootStackParamList, 'MaintenanceDetails'>;

function getVehicleImage(type?: VehicleType) {
  switch (type) {
    case 'taxi':
      return require('@/assets/images/vehicle-type-taxi-3d-v1.png');
    case 'truck':
      return require('@/assets/images/vehicle-type-truck-3d-v1.png');
    case 'personal_car':
    default:
      return require('@/assets/images/vehicle-type-car-3d-v1.png');
  }
}

export function MaintenanceDetailsScreen({ navigation, route }: Props) {
  const { maintenance, deleteMaintenance } = useMaintenance();
  const { vehicles } = useVehicle();
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  const record = maintenance.find((r) => r.id === route.params.maintenanceId);
  const vehicle = vehicles.find((v) => v.id === record?.vehicleId);

  if (!record || !vehicle) {
    return (
      <Screen>
        <AppHeader onBack={() => navigation.goBack()} title="Entretien introuvable" />
        <View style={styles.center}>
          <Text style={styles.errorText}>Cet entretien a été supprimé ou est introuvable.</Text>
        </View>
      </Screen>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteMaintenance(record.id);
      navigation.navigate('MaintenanceList');
    } catch {
      Alert.alert('Erreur', 'Impossible de supprimer cet entretien.');
    }
  };

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        title="Détails entretien"
        onBack={() => navigation.goBack()}
        align="center"
        action={
          <View style={styles.headerActions}>
            <Pressable
              hitSlop={8}
              onPress={() => navigation.navigate('EditMaintenance', { maintenanceId: record.id })}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.actionPressed]}
            >
              <Ionicons name="create-outline" size={24} color={colors.primary} />
            </Pressable>
            <Pressable
              hitSlop={8}
              onPress={() => setDeleteModalVisible(true)}
              style={({ pressed }) => [styles.actionBtn, pressed && styles.actionPressed]}
            >
              <Ionicons name="trash-outline" size={24} color={colors.danger} />
            </Pressable>
          </View>
        }
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Vehicle Hero */}
        <View style={styles.hero}>
          <Image
            source={getVehicleImage(vehicle.type)}
            style={styles.heroImage}
            resizeMode="contain"
          />
          <LicensePlate plate={vehicle.licensePlate} />
          <Text style={styles.heroTitle}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
        </View>

        {/* Info Grid */}
        <Text style={styles.sectionTitle}>Informations</Text>
        <AppCard style={styles.infoCard}>
          <View style={styles.infoRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="construct-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoCopy}>
              <Text style={styles.infoLabel}>Type d'opération</Text>
              <Text style={styles.infoValue}>{record.type}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          
          <View style={styles.infoRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoCopy}>
              <Text style={styles.infoLabel}>Date d'opération</Text>
              <Text style={styles.infoValue}>{formatDate(record.date)}</Text>
            </View>
          </View>

          {record.mileage && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Ionicons name="speedometer-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.infoCopy}>
                  <Text style={styles.infoLabel}>Kilométrage</Text>
                  <Text style={styles.infoValue}>{record.mileage} km</Text>
                </View>
              </View>
            </>
          )}

          {record.cost !== undefined && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Ionicons name="cash-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.infoCopy}>
                  <Text style={styles.infoLabel}>Coût</Text>
                  <Text style={styles.infoValue}>{record.cost.toFixed(2)} DH</Text>
                </View>
              </View>
            </>
          )}

          {record.garage && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Ionicons name="location-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.infoCopy}>
                  <Text style={styles.infoLabel}>Garage</Text>
                  <Text style={styles.infoValue}>{record.garage}</Text>
                </View>
              </View>
            </>
          )}

          {record.nextMaintenanceDate && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <View style={styles.iconContainer}>
                  <Ionicons name="time-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.infoCopy}>
                  <Text style={styles.infoLabel}>Prochain entretien</Text>
                  <Text style={styles.infoValue}>{formatDate(record.nextMaintenanceDate)}</Text>
                </View>
              </View>
            </>
          )}
        </AppCard>

        {/* Notes */}
        {record.notes && (
          <>
            <Text style={styles.sectionTitle}>Notes</Text>
            <AppCard style={styles.notesCard}>
              <Text style={styles.notesText}>{record.notes}</Text>
            </AppCard>
          </>
        )}
      </ScrollView>

      {/* Delete Modal uses DeleteDocumentModal temporarily if DeleteMaintenanceModal doesn't exist. Actually, let's just make it a generic dialog or use Alert, or use DeleteDocumentModal and change text if possible. Wait, let me check what DeleteVehicleModal does, or I'll just use the standard DeleteVehicleModal style. */}
      {deleteModalVisible && (
        <View style={[StyleSheet.absoluteFill, styles.modalOverlay]}>
          <AppCard style={styles.modalCard}>
            <View style={styles.modalIconWrap}>
              <Ionicons name="trash" size={32} color={colors.danger} />
            </View>
            <Text style={styles.modalTitle}>Supprimer l'entretien</Text>
            <Text style={styles.modalText}>
              Êtes-vous sûr de vouloir supprimer cet entretien ? Cette action est irréversible.
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setDeleteModalVisible(false)}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Annuler</Text>
              </Pressable>
              <Pressable onPress={handleDelete} style={styles.modalDeleteBtn}>
                <Text style={styles.modalDeleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </AppCard>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionBtn: {
    padding: spacing.xs,
  },
  actionPressed: {
    opacity: 0.7,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  heroImage: {
    width: 140,
    height: 100,
    marginBottom: spacing.md,
  },
  heroTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.md,
  },
  sectionTitle: {
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  infoCard: {
    padding: spacing.md,
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCopy: {
    flex: 1,
  },
  infoLabel: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  notesCard: {
    padding: spacing.md,
  },
  notesText: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    lineHeight: typography.lineHeights.body,
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    zIndex: 1000,
  },
  modalCard: {
    width: '100%',
    padding: spacing.xl,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 64,
    height: 64,
    borderRadius: radii.round,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  modalTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  modalText: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.lineHeights.body,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    width: '100%',
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: radii.button,
    backgroundColor: colors.backgroundSubtle,
  },
  modalCancelText: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  modalDeleteBtn: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderRadius: radii.button,
    backgroundColor: colors.danger,
  },
  modalDeleteText: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.white,
  },
});
