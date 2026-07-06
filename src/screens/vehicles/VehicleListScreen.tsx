import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppCard,
  AppHeader,
  AppInput,
  Screen,
  StateView,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { Vehicle } from '@/types/models';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';

export function VehicleListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const {
    deleteVehicle,
    documents,
    error,
    expenses,
    loading,
    maintenance,
    retry,
    vehicles,
  } = useAppData();
  const [query, setQuery] = useState('');

  const visibleVehicles = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    if (!normalized) return vehicles;
    return vehicles.filter((vehicle) =>
      [
        vehicle.brand,
        vehicle.model,
        vehicle.licensePlate,
        vehicleTypeLabels[vehicle.type],
      ]
        .join(' ')
        .toLocaleLowerCase('fr')
        .includes(normalized),
    );
  }, [query, vehicles]);

  const confirmDelete = (vehicle: Vehicle) => {
    Alert.alert(
      'Supprimer le véhicule',
      `Supprimer ${vehicleName(vehicle.brand, vehicle.model)} et toutes ses données associées ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void deleteVehicle(vehicle.id).catch(() =>
              Alert.alert(
                'Suppression impossible',
                'Vos données sont conservées. Réessayez.',
              ),
            );
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <AppHeader
        action={
          <Pressable
            accessibilityLabel="Ajouter un véhicule"
            accessibilityRole="button"
            onPress={() => navigation.navigate('ChooseVehicleType')}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.white} name="add" size={24} />
          </Pressable>
        }
        subtitle={`${vehicles.length} véhicule${vehicles.length > 1 ? 's' : ''}`}
        title="Mes véhicules"
      />

      {loading ? (
        <StateView
          description="Chargement de vos véhicules."
          loading
          title="Chargement"
        />
      ) : error ? (
        <StateView
          actionLabel="Réessayer"
          description={error}
          onAction={() => void retry()}
          title="Chargement impossible"
          tone="error"
        />
      ) : vehicles.length === 0 ? (
        <StateView
          actionLabel="Ajouter un véhicule"
          description="Ajoutez votre premier véhicule pour organiser ses documents, entretiens et dépenses."
          icon="car-sport-outline"
          onAction={() => navigation.navigate('ChooseVehicleType')}
          title="Aucun véhicule"
        />
      ) : (
        <>
          <AppInput
            leftAccessory={
              <Ionicons color={colors.textSecondary} name="search-outline" size={18} />
            }
            onChangeText={setQuery}
            placeholder="Rechercher un véhicule"
            value={query}
          />
          {visibleVehicles.length === 0 ? (
            <StateView
              actionLabel="Effacer la recherche"
              description="Essayez avec une autre marque, un modèle ou une immatriculation."
              icon="search-outline"
              onAction={() => setQuery('')}
              title="Aucun résultat trouvé"
            />
          ) : (
            visibleVehicles.map((vehicle) => {
              const documentCount = documents.filter(
                (document) => document.vehicleId === vehicle.id,
              ).length;
              const maintenanceCount = maintenance.filter(
                (record) => record.vehicleId === vehicle.id,
              ).length;
              const expenseTotal = expenses
                .filter((expense) => expense.vehicleId === vehicle.id)
                .reduce((total, expense) => total + expense.amount, 0);
              return (
                <AppCard
                  key={vehicle.id}
                  onPress={() =>
                    navigation.navigate('VehicleDetails', {
                      vehicleId: vehicle.id,
                    })
                  }
                  style={styles.card}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.vehicleIcon}>
                      <Ionicons
                        color={colors.primary}
                        name="car-sport-outline"
                        size={24}
                      />
                    </View>
                    <View style={styles.vehicleCopy}>
                      <Text numberOfLines={1} style={styles.vehicleTitle}>
                        {vehicleName(vehicle.brand, vehicle.model)}
                      </Text>
                      <Text style={styles.vehicleMeta}>
                        {vehicle.licensePlate} · {vehicleTypeLabels[vehicle.type]}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityLabel="Supprimer ce véhicule"
                      hitSlop={12}
                      onPress={(event) => {
                        event.stopPropagation();
                        confirmDelete(vehicle);
                      }}
                      style={({ pressed }) => [styles.deleteBtn, pressed && styles.deleteBtnPressed]}
                    >
                      <Ionicons
                        color={colors.danger}
                        name="trash-outline"
                        size={18}
                      />
                    </Pressable>
                  </View>
                  <View style={styles.metrics}>
                    <Metric label="Documents" value={`${documentCount}`} />
                    <Metric label="Entretiens" value={`${maintenanceCount}`} />
                    <Metric label="Dépenses" value={`${expenseTotal.toFixed(0)} DH`} />
                  </View>
                </AppCard>
              );
            })
          )}
        </>
      )}
    </Screen>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.round,
    height: componentSizes.iconButton,
    justifyContent: 'center',
    width: componentSizes.iconButton,
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  card: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  vehicleIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  vehicleCopy: {
    flex: 1,
    gap: 2,
  },
  vehicleTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  vehicleMeta: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  deleteBtn: {
    padding: spacing.xs,
    borderRadius: radii.round,
    backgroundColor: colors.dangerSoft,
  },
  deleteBtnPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },
  metrics: {
    borderTopColor: 'rgba(13, 43, 69, 0.06)',
    borderTopWidth: 1,
    flexDirection: 'row',
    paddingTop: spacing.md,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  metricValue: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
});
