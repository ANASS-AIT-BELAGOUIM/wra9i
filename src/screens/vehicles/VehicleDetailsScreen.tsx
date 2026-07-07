import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, DeleteVehicleModal, LicensePlate, Screen, StateView } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleDetails'>;

export function VehicleDetailsScreen({ navigation, route }: Props) {
  const { deleteVehicle, documents, expenses, maintenance, vehicles } = useAppData();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  if (!vehicle) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour aux véhicules"
          description="Ce véhicule a peut-être été supprimé."
          onAction={() => navigation.replace('MainTabs', { screen: 'Vehicles' })}
          title="Véhicule introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  const handleMenuPress = () => {
    Alert.alert(
      'Options',
      'Que voulez-vous faire ?',
      [
        { text: 'Modifier', onPress: () => navigation.navigate('EditVehicle', { vehicleId: vehicle.id }) },
        { text: 'Supprimer', onPress: () => setDeleteModalVisible(true), style: 'destructive' },
        { text: 'Annuler', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const handleConfirmDelete = () => {
    setDeleteModalVisible(false);
    void deleteVehicle(vehicle.id)
      .then(() => navigation.replace('MainTabs', { screen: 'Vehicles' }))
      .catch(() => Alert.alert('Suppression impossible', 'Vos données sont conservées. Réessayez.'));
  };

  const expTotal = expenses
    .filter((e) => e.vehicleId === vehicle.id)
    .reduce((total, e) => total + e.amount, 0);

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Détails du véhicule"
        align="center"
        action={
          <Pressable onPress={handleMenuPress} style={styles.menuBtn}>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.text} />
          </Pressable>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero */}
        <View style={styles.heroContainer}>
          <View style={styles.heroImageWrapper}>
            {vehicle.photo ? (
              <Image source={{ uri: vehicle.photo }} style={styles.photo} />
            ) : (
              <View style={styles.placeholder}>
                <Ionicons color={colors.white} name="car-sport-outline" size={64} />
              </View>
            )}
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
            <LicensePlate plate={vehicle.licensePlate} />
            <View style={styles.heroActiveBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeText}>Actif</Text>
            </View>
          </View>
        </View>

        {/* Informations générales */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBlock}>
              <Ionicons name="car-sport" size={16} color={colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Informations générales</Text>
          </View>
          
          <AppCard style={styles.gridCard}>
            <View style={styles.gridRow}>
              <View style={styles.gridItem}>
                <Ionicons name="car-sport-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Type</Text>
                  <Text style={styles.gridValue}>{vehicleTypeLabels[vehicle.type]}</Text>
                </View>
              </View>
              <View style={styles.gridItem}>
                <Ionicons name="calendar-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Année</Text>
                  <Text style={styles.gridValue}>{vehicle.year ?? '-'}</Text>
                </View>
              </View>
            </View>
            <View style={styles.gridDivider} />
            <View style={styles.gridRow}>
              <View style={styles.gridItem}>
                <Ionicons name="shield-checkmark-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Marque</Text>
                  <Text style={styles.gridValue}>{vehicle.brand}</Text>
                </View>
              </View>
              <View style={styles.gridItem}>
                <Ionicons name="car-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Modèle</Text>
                  <Text style={styles.gridValue}>{vehicle.model}</Text>
                </View>
              </View>
            </View>
            <View style={styles.gridDivider} />
            <View style={styles.gridRow}>
              <View style={styles.gridItem}>
                <Ionicons name="water-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Énergie</Text>
                  <Text style={styles.gridValue}>{vehicle.fuelType ?? '-'}</Text>
                </View>
              </View>
              <View style={styles.gridItem}>
                <Ionicons name="color-palette-outline" size={16} color={colors.primary} />
                <View>
                  <Text style={styles.gridLabel}>Couleur</Text>
                  <Text style={styles.gridValue}>{vehicle.color ?? '-'}</Text>
                </View>
              </View>
            </View>
          </AppCard>
        </View>

        {/* Identification */}
        <View style={styles.section}>
          <AppCard style={styles.identCard}>
            <View style={styles.identRow}>
              <View style={styles.identIconBlock}>
                <Ionicons name="pricetag-outline" size={18} color={colors.white} />
                <Text style={styles.identIconText}>MA</Text>
              </View>
              <View style={styles.identCopy}>
                <Text style={styles.identLabel}>Immatriculation</Text>
                <Text style={styles.identValue}>{vehicle.licensePlate}</Text>
              </View>
              <Pressable style={styles.copyBtn}>
                <Ionicons name="copy-outline" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.identDivider} />
            <View style={styles.identRow}>
              <View style={styles.identIconBlockAlt}>
                <Ionicons name="barcode-outline" size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.identCopy}>
                <Text style={styles.identLabel}>Numéro de châssis (VIN)</Text>
                <Text style={styles.identValue}>{vehicle.vin ?? '-'}</Text>
              </View>
              <Pressable style={styles.copyBtn}>
                <Ionicons name="copy-outline" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.identDivider} />
            <View style={styles.identRow}>
              <View style={styles.identIconBlockAlt}>
                <Ionicons name="speedometer-outline" size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.identCopy}>
                <Text style={styles.identLabel}>Kilométrage actuel</Text>
                <Text style={styles.identValue}>{vehicle.currentMileage ? `${vehicle.currentMileage.toLocaleString('fr-FR')} km` : '-'}</Text>
              </View>
            </View>
          </AppCard>
        </View>

        {/* Statut des documents */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionIconBlock}>
                <Ionicons name="document-text" size={16} color={colors.primary} />
              </View>
              <Text style={styles.sectionTitle}>Statut des documents</Text>
            </View>
            <Pressable>
              <Text style={styles.seeAll}>Voir tout {'>'}</Text>
            </Pressable>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.docStatsScroll}>
            <DocStatCard value="2" label="Expirés" tone="danger" icon="close-circle-outline" />
            <DocStatCard value="1" label="Bientôt expirés" tone="warning" icon="time-outline" />
            <DocStatCard value="6" label="À jour" tone="success" icon="checkmark-circle-outline" />
            <DocStatCard value="9" label="Total" tone="info" icon="folder-outline" />
          </ScrollView>
        </View>

        {/* Informations d'entretien */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionIconBlock}>
                <Ionicons name="construct" size={16} color={colors.primary} />
              </View>
              <Text style={styles.sectionTitle}>Informations d'entretien</Text>
            </View>
            <Pressable>
              <Text style={styles.seeAll}>Voir tout {'>'}</Text>
            </Pressable>
          </View>

          <AppCard style={styles.maintCard}>
            <View style={styles.maintRow}>
              <View style={styles.maintIconBlock}>
                <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.maintCopy}>
                <Text style={styles.maintTitle}>Prochain entretien</Text>
                <Text style={styles.maintDesc}>Vidange + Filtre</Text>
              </View>
              <View style={styles.maintRight}>
                <Text style={styles.maintDate}>15/07/2025</Text>
                <Text style={styles.maintSub}>Dans 3 200 km</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={styles.maintChevron} />
            </View>
            <View style={styles.maintDivider} />
            <View style={styles.maintRow}>
              <View style={styles.maintIconBlock}>
                <Ionicons name="checkmark-done-outline" size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.maintCopy}>
                <Text style={styles.maintTitle}>Dernier entretien</Text>
                <Text style={styles.maintDesc}>Vidange + Filtre</Text>
              </View>
              <View style={styles.maintRight}>
                <Text style={styles.maintDate}>15/04/2025</Text>
                <Text style={styles.maintSub}>À 54 800 km</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={styles.maintChevron} />
            </View>
          </AppCard>
        </View>

        {/* Résumé des dépenses */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionIconBlock}>
                <Ionicons name="cash" size={16} color={colors.primary} />
              </View>
              <Text style={styles.sectionTitle}>Résumé des dépenses</Text>
            </View>
            <Pressable>
              <Text style={styles.seeAll}>Voir tout {'>'}</Text>
            </Pressable>
          </View>

          <AppCard style={styles.expCard}>
            <View style={styles.expHeader}>
              <View style={styles.expIconBlock}>
                <Ionicons name="wallet-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.expCopy}>
                <Text style={styles.expLabel}>Total dépenses</Text>
                <Text style={styles.expValue}>{expTotal.toLocaleString('fr-FR')} MAD</Text>
              </View>
              <View style={styles.expDropdown}>
                <Text style={styles.expDropdownText}>Cette année</Text>
                <Ionicons name="chevron-down" size={16} color={colors.text} />
              </View>
            </View>
          </AppCard>
        </View>

      </ScrollView>

      <DeleteVehicleModal
        visible={deleteModalVisible}
        vehicleName={vehicleName(vehicle.brand, vehicle.model)}
        onCancel={() => setDeleteModalVisible(false)}
        onConfirm={handleConfirmDelete}
      />
    </Screen>
  );
}

function DocStatCard({ value, label, tone, icon }: { value: string; label: string; tone: 'danger' | 'warning' | 'success' | 'info'; icon: React.ComponentProps<typeof Ionicons>['name'] }) {
  const colorMap = {
    danger: colors.danger,
    warning: colors.warning,
    success: colors.success,
    info: colors.primary,
  };
  const color = colorMap[tone];
  const bgColorMap = {
    danger: colors.dangerSoft,
    warning: '#FFF5E6', // Warning soft
    success: colors.successSoft,
    info: colors.primarySoft,
  };
  const bgColor = bgColorMap[tone];

  return (
    <AppCard style={styles.docStatCard}>
      <View style={[styles.docStatIcon, { backgroundColor: bgColor }]}>
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.docStatValue}>{value}</Text>
      <Text style={[styles.docStatLabel, { color }]}>{label}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  menuBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(13, 43, 69, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  heroContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  heroImageWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b0b8c1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  heroActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  activeText: {
    color: colors.success,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIconBlock: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  seeAll: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  gridCard: {
    marginHorizontal: spacing.md,
    padding: spacing.md,
    gap: spacing.md,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  gridLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    marginBottom: 2,
  },
  gridValue: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  gridDivider: {
    height: 1,
    backgroundColor: 'rgba(13, 43, 69, 0.06)',
  },
  identCard: {
    marginHorizontal: spacing.md,
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
  },
  identRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  identIconBlock: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: '#0F52BA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  identIconText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  identIconBlockAlt: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identCopy: {
    flex: 1,
  },
  identLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    marginBottom: 2,
  },
  identValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
  },
  copyBtn: {
    padding: spacing.xs,
  },
  identDivider: {
    height: 1,
    backgroundColor: 'rgba(13, 43, 69, 0.06)',
  },
  docStatsScroll: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  docStatCard: {
    padding: spacing.md,
    alignItems: 'center',
    minWidth: 90,
  },
  docStatIcon: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  docStatValue: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  docStatLabel: {
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  maintCard: {
    marginHorizontal: spacing.md,
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
  },
  maintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  maintIconBlock: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maintCopy: {
    flex: 1,
  },
  maintTitle: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  maintDesc: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  maintRight: {
    alignItems: 'flex-end',
  },
  maintDate: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  maintSub: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  maintChevron: {
    marginLeft: spacing.xs,
  },
  maintDivider: {
    height: 1,
    backgroundColor: 'rgba(13, 43, 69, 0.06)',
  },
  expCard: {
    marginHorizontal: spacing.md,
  },
  expHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  expIconBlock: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expCopy: {
    flex: 1,
  },
  expLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    marginBottom: 2,
  },
  expValue: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  expDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderRadius: radii.md,
    gap: 4,
  },
  expDropdownText: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
});
