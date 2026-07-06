import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Badge, Screen, StateView } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleDetails'>;

export function VehicleDetailsScreen({ navigation, route }: Props) {
  const { deleteVehicle, documents, expenses, maintenance, vehicles } =
    useAppData();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);

  if (!vehicle) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour aux véhicules"
          description="Ce véhicule a peut-être été supprimé."
          onAction={() =>
            navigation.replace('MainTabs', { screen: 'Vehicles' })
          }
          title="Véhicule introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  const vehicleDocuments = documents.filter(
    (document) => document.vehicleId === vehicle.id,
  );
  const vehicleMaintenance = maintenance.filter(
    (record) => record.vehicleId === vehicle.id,
  );
  const vehicleExpenses = expenses.filter(
    (expense) => expense.vehicleId === vehicle.id,
  );
  const expenseTotal = vehicleExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  const confirmDelete = () => {
    Alert.alert(
      'Supprimer le véhicule',
      'Ses documents, entretiens, dépenses et rappels seront également supprimés.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void deleteVehicle(vehicle.id)
              .then(() =>
                navigation.replace('MainTabs', { screen: 'Vehicles' }),
              )
              .catch(() =>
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
        onBack={() => navigation.goBack()}
        subtitle={vehicle.licensePlate}
        title={vehicleName(vehicle.brand, vehicle.model)}
        align="center"
      />
      <AppCard style={styles.hero}>
        {vehicle.photo ? (
          <Image source={{ uri: vehicle.photo }} style={styles.photo} />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons
              color={colors.primary}
              name="car-sport-outline"
              size={48}
            />
          </View>
        )}
        <View style={styles.heroMeta}>
          <Badge label={vehicleTypeLabels[vehicle.type]} variant="info" style={styles.badge} />
          <Text style={styles.details}>
            {vehicle.year ?? 'Année non renseignée'}
            {vehicle.fuelType ? ` · ${vehicle.fuelType}` : ''}
            {vehicle.currentMileage !== undefined
              ? ` · ${vehicle.currentMileage.toLocaleString('fr-FR')} km`
              : ''}
          </Text>
        </View>
      </AppCard>

      <View style={styles.summaryGrid}>
        <Summary label="Documents" value={`${vehicleDocuments.length}`} />
        <Summary label="Entretiens" value={`${vehicleMaintenance.length}`} />
        <Summary label="Dépenses" value={`${expenseTotal.toFixed(0)} DH`} />
      </View>

      <Text style={styles.sectionTitle}>Ajouter</Text>
      <View style={styles.actions}>
        <AppButton
          onPress={() =>
            navigation.navigate('AddDocument', { vehicleId: vehicle.id })
          }
          style={styles.actionBtn}
          title="Document"
        />
        <AppButton
          onPress={() =>
            navigation.navigate('AddMaintenance', { vehicleId: vehicle.id })
          }
          style={styles.actionBtn}
          title="Entretien"
          variant="outline"
        />
        <AppButton
          onPress={() =>
            navigation.navigate('AddExpense', { vehicleId: vehicle.id })
          }
          style={styles.actionBtn}
          title="Dépense"
          variant="outline"
        />
      </View>

      <Text style={styles.sectionTitle}>Historique</Text>
      <View style={styles.historyList}>
        <AppButton
          onPress={() =>
            navigation.navigate('DocumentsList', { vehicleId: vehicle.id })
          }
          title="Voir les documents"
          variant="outline"
          leftIcon={<Ionicons name="document-text-outline" size={18} />}
        />
        <AppButton
          onPress={() =>
            navigation.navigate('MaintenanceList', { vehicleId: vehicle.id })
          }
          title="Voir les entretiens"
          variant="outline"
          leftIcon={<Ionicons name="construct-outline" size={18} />}
        />
        <AppButton
          onPress={() =>
            navigation.navigate('ExpensesList', { vehicleId: vehicle.id })
          }
          title="Voir les dépenses"
          variant="outline"
          leftIcon={<Ionicons name="wallet-outline" size={18} />}
        />
      </View>

      <View style={styles.dangerZone}>
        <AppButton
          onPress={() =>
            navigation.navigate('EditVehicle', { vehicleId: vehicle.id })
          }
          title="Modifier le véhicule"
          variant="ghost"
        />
        <AppButton
          onPress={confirmDelete}
          title="Supprimer le véhicule"
          variant="danger"
        />
      </View>
    </Screen>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <AppCard style={styles.summaryCard} variant="outlined">
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.card,
    overflow: 'hidden',
    padding: spacing.md,
  },
  photo: {
    borderRadius: radii.md,
    height: 190,
    width: '100%',
  },
  placeholder: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 160,
    justifyContent: 'center',
    width: '100%',
  },
  heroMeta: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    alignSelf: 'center',
  },
  details: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  summaryCard: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  summaryValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
  historyList: {
    gap: spacing.sm,
  },
  dangerZone: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
