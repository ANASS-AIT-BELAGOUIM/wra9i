import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, DeleteVehicleModal, LicensePlate, Screen, StateView, VehicleOptionsModal } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';
import { vehicleTypeOptions } from '@/screens/vehicles/ChooseVehicleTypeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleDetails'>;

export function VehicleDetailsScreen({ navigation, route }: Props) {
  const { deleteVehicle, documents, vehicles } = useAppData();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);
  const typeOption = vehicle ? vehicleTypeOptions.find((o) => o.type === vehicle.type) : null;
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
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
    setOptionsModalVisible(true);
  };

  const handleConfirmDelete = () => {
    setDeleteModalVisible(false);
    void deleteVehicle(vehicle.id)
      .then(() => navigation.replace('MainTabs', { screen: 'Vehicles' }))
      .catch(() => Alert.alert('Suppression impossible', 'Vos données sont conservées. Réessayez.'));
  };

  const handleCopy = (text: string, label: string) => {
    void Clipboard.setStringAsync(text);
    Alert.alert('Copié', `${label} copié dans le presse-papiers.`);
  };

  const vehicleDocs = documents.filter((d) => d.vehicleId === vehicle.id);
  const expiredDocs = vehicleDocs.filter((d) => d.status === 'expired').length;
  const expiringSoonDocs = vehicleDocs.filter((d) => d.status === 'expiringSoon').length;
  const upToDateDocs = vehicleDocs.filter((d) => d.status === 'upToDate').length;
  const totalDocs = vehicleDocs.length;

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Détails du véhicule"
        align="center"
        action={
          <Pressable onPress={handleMenuPress} style={styles.menuBtn}>
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
          </Pressable>
        }
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero */}
        <View style={styles.heroContainer}>
          <View style={styles.heroImageWrapper}>
            {vehicle.photo ? (
              <Image source={{ uri: vehicle.photo }} style={styles.photo} />
            ) : typeOption ? (
              <View style={[styles.placeholder, { backgroundColor: typeOption.bgColor }]}>
                <Image source={typeOption.image} style={styles.hero3dImage} />
              </View>
            ) : (
              <View style={styles.placeholder}>
                <Ionicons color={colors.white} name="car-sport-outline" size={56} />
              </View>
            )}
          </View>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle} numberOfLines={2}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
            <LicensePlate plate={vehicle.licensePlate} />
          </View>
        </View>

        {/* Informations du véhicule */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <View style={styles.sectionIconBlock}>
                <Ionicons name="car-sport" size={16} color={colors.primary} />
              </View>
              <Text style={styles.sectionTitle}>Informations du véhicule</Text>
            </View>
          </View>

          <AppCard style={styles.verticalListCard}>
            {/* Type */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Type</Text>
              <Text style={styles.fieldValue}>{vehicleTypeLabels[vehicle.type]}</Text>
            </View>
            <View style={styles.fieldDivider} />

            {/* Année */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Année</Text>
              <Text style={styles.fieldValue}>{vehicle.year ?? '-'}</Text>
            </View>
            <View style={styles.fieldDivider} />

            {/* Marque */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Marque</Text>
              <Text style={styles.fieldValue}>{vehicle.brand}</Text>
            </View>
            <View style={styles.fieldDivider} />

            {/* Modèle */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Modèle</Text>
              <Text style={styles.fieldValue}>{vehicle.model}</Text>
            </View>
            <View style={styles.fieldDivider} />

            {/* Énergie */}
            <View style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>Énergie</Text>
              <Text style={styles.fieldValue}>{vehicle.fuelType ?? '-'}</Text>
            </View>
            <View style={styles.fieldDivider} />

            {/* Immatriculation */}
            <View style={styles.fieldBlockRow}>
              <View style={styles.fieldBlockLeft}>
                <Text style={styles.fieldLabel}>Immatriculation</Text>
                <Text style={styles.fieldValue}>{vehicle.licensePlate}</Text>
              </View>
              <Pressable style={styles.copyBtn} onPress={() => handleCopy(vehicle.licensePlate, 'Immatriculation')}>
                <Ionicons name="copy-outline" size={18} color={colors.primary} />
              </Pressable>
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
            <Pressable
              style={styles.seeAllBtn}
              onPress={() => navigation.navigate('DocumentsList', { vehicleId: vehicle.id })}
            >
              <Text style={styles.seeAll}>Voir tout</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.docStatsRow}>
            <DocStatCard value={`${expiredDocs}`} label="Expirés" tone="danger" icon="close-circle-outline" />
            <DocStatCard value={`${expiringSoonDocs}`} label={'Bientôt\nexpirés'} tone="warning" icon="time-outline" />
            <DocStatCard value={`${upToDateDocs}`} label="À jour" tone="success" icon="checkmark-circle-outline" />
            <DocStatCard value={`${totalDocs}`} label="Total" tone="info" icon="folder-outline" />
          </View>
        </View>
      </ScrollView>

      <VehicleOptionsModal
        visible={optionsModalVisible}
        vehicleName={vehicleName(vehicle.brand, vehicle.model)}
        onClose={() => setOptionsModalVisible(false)}
        onEdit={() => navigation.navigate('EditVehicle', { vehicleId: vehicle.id })}
        onDelete={() => setDeleteModalVisible(true)}
      />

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
    warning: colors.warningSoft,
    success: colors.successSoft,
    info: colors.primarySoft,
  };
  const bgColor = bgColorMap[tone];

  return (
    <View style={[styles.docStatCard, { backgroundColor: bgColor }]}>
      <View style={[styles.docStatIcon, { backgroundColor: colors.white }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.docStatValue, { color }]}>{value}</Text>
      <Text style={styles.docStatLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  menuBtn: {
    padding: spacing.xs,
  },
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  heroContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  heroImageWrapper: {
    borderRadius: radii.md,
    height: 72,
    overflow: 'hidden',
    width: 72,
  },
  photo: {
    height: '100%',
    width: '100%',
  },
  placeholder: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
    overflow: 'hidden',
  },
  hero3dImage: {
    width: 62,
    height: 62,
    resizeMode: 'contain',
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  heroActiveBadge: {
    alignItems: 'center',
    backgroundColor: '#EAF3FF',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  activeDot: {
    backgroundColor: '#006233',
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  activeText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  section: {
    gap: spacing.xs,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  sectionHeaderLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  sectionIconBlock: {
    alignItems: 'center',
    backgroundColor: '#EAF3FF',
    borderRadius: 6,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  seeAllBtn: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  seeAll: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  verticalListCard: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  fieldBlock: {
    gap: 4,
    paddingVertical: 6,
  },
  fieldBlockRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  fieldBlockLeft: {
    flex: 1,
    gap: 4,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  fieldValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  fieldDivider: {
    backgroundColor: 'rgba(13, 43, 69, 0.06)',
    height: 1,
    marginVertical: 2,
  },
  gridRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  gridItem: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.xs,
  },
  gridIconBlock: {
    alignItems: 'center',
    backgroundColor: '#EAF3FF',
    borderRadius: 8,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  gridTextBlock: {
    flex: 1,
  },
  gridLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  gridValue: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  gridVertDivider: {
    backgroundColor: colors.border,
    height: 32,
    marginHorizontal: spacing.xs,
    width: 1,
  },
  gridDivider: {
    backgroundColor: colors.border,
    height: 1,
    marginVertical: spacing.sm,
  },
  identCard: {
    padding: spacing.md,
  },
  identRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  identIconBlock: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  identIconText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  identIconBlockAlt: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: 8,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  identCopy: {
    flex: 1,
  },
  identLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  identValue: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  copyBtn: {
    padding: spacing.xs,
  },
  docStatsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  docStatCard: {
    alignItems: 'center',
    borderRadius: radii.md,
    flex: 1,
    padding: spacing.sm,
  },
  docStatIcon: {
    alignItems: 'center',
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    marginBottom: 4,
    width: 28,
  },
  docStatValue: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  docStatLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    marginTop: 2,
    textAlign: 'center',
  },
});
