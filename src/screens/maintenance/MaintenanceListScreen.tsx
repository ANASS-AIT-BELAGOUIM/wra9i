import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, AppInput, Screen, StateView } from '@/components';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'MaintenanceList'>;

export function MaintenanceListScreen({ navigation, route }: Props) {
  const { deleteMaintenance, error, loading, maintenance, retry } =
    useMaintenance();
  const { vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const vehicleId = route.params?.vehicleId;
  const scopedRecords = maintenance.filter(
    (record) => !vehicleId || record.vehicleId === vehicleId,
  );
  const records = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    return scopedRecords
      .filter((record) => {
        const vehicle = vehicles.find((item) => item.id === record.vehicleId);
        return (
          !normalized ||
          [
            record.type,
            record.garage,
            record.technician,
            record.notes,
            vehicle?.brand,
            vehicle?.model,
          ]
            .filter(Boolean)
            .join(' ')
            .toLocaleLowerCase('fr')
            .includes(normalized)
        );
      })
      .sort(
        (left, right) =>
          new Date(right.date).getTime() - new Date(left.date).getTime(),
      );
  }, [query, scopedRecords, vehicles]);

  const confirmDelete = (id: string) => {
    Alert.alert('Supprimer l’entretien', 'Le rappel futur sera aussi supprimé.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void deleteMaintenance(id).catch(() =>
            Alert.alert(
              'Suppression impossible',
              'Vos données sont conservées. Réessayez.',
            ),
          );
        },
      },
    ]);
  };

  return (
    <Screen>
      <AppHeader
        action={
          <Pressable
            accessibilityLabel="Ajouter un entretien"
            onPress={() => navigation.navigate('AddMaintenance', { vehicleId })}
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.white} name="add" size={24} />
          </Pressable>
        }
        onBack={() => navigation.goBack()}
        subtitle={`${scopedRecords.length} opération${scopedRecords.length > 1 ? 's' : ''}`}
        title="Entretiens"
        align="center"
      />
      {loading ? (
        <StateView description="Chargement des entretiens." loading title="Chargement" />
      ) : error ? (
        <StateView
          actionLabel="Réessayer"
          description={error}
          onAction={() => void retry()}
          title="Chargement impossible"
          tone="error"
        />
      ) : scopedRecords.length === 0 ? (
        <StateView
          actionLabel="Ajouter un entretien"
          description="Enregistrez votre première opération de maintenance pour commencer."
          icon="construct-outline"
          onAction={() => navigation.navigate('AddMaintenance', { vehicleId })}
          title="Aucun entretien"
        />
      ) : (
        <>
          <AppInput
            leftAccessory={
              <Ionicons color={colors.textSecondary} name="search-outline" size={18} />
            }
            onChangeText={setQuery}
            placeholder="Rechercher un entretien"
            value={query}
          />
          {records.length === 0 ? (
            <StateView
              actionLabel="Effacer la recherche"
              description="Essayez avec un autre mot-clé."
              onAction={() => setQuery('')}
              title="Aucun résultat trouvé"
            />
          ) : (
            records.map((record) => {
              const vehicle = vehicles.find(
                (item) => item.id === record.vehicleId,
              );
              return (
                <AppCard key={record.id} style={styles.card} padding="medium">
                  <View style={styles.icon}>
                    <Ionicons color={colors.secondary} name="construct-outline" size={22} />
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.title}>{record.type}</Text>
                    <Text style={styles.meta}>
                      {vehicle
                        ? vehicleName(vehicle.brand, vehicle.model)
                        : 'Véhicule introuvable'}
                    </Text>
                    <Text style={styles.subMeta}>
                      {formatDate(record.date)}
                      {record.cost !== undefined ? ` · ${record.cost.toFixed(0)} DH` : ''}
                    </Text>
                  </View>
                  <View style={styles.actions}>
                    <Pressable
                      accessibilityLabel="Modifier l’entretien"
                      hitSlop={8}
                      onPress={() =>
                        navigation.navigate('EditMaintenance', {
                          maintenanceId: record.id,
                        })
                      }
                      style={({ pressed }) => [styles.actionBtn, styles.editBtn, pressed && styles.actionPressed]}
                    >
                      <Ionicons color={colors.primary} name="create-outline" size={18} />
                    </Pressable>
                    <Pressable
                      accessibilityLabel="Supprimer l’entretien"
                      hitSlop={8}
                      onPress={() => confirmDelete(record.id)}
                      style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && styles.actionPressed]}
                    >
                      <Ionicons color={colors.danger} name="trash-outline" size={18} />
                    </Pressable>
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
    transform: [{ scale: 0.96 }],
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.card,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.secondarySoft,
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  subMeta: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionBtn: {
    height: 36,
    width: 36,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editBtn: {
    backgroundColor: colors.primarySoft,
  },
  deleteBtn: {
    backgroundColor: colors.dangerSoft,
  },
  actionPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
});
