import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View, Image } from 'react-native';

import { AppCard, AppHeader, AppInput, Screen, StateView, AppButton } from '@/components';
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

  // Removed confirmDelete since we delete from Details Screen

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
        <View style={styles.emptyState}>
          <Image
            source={require('@/assets/images/Aucun entretien.png')}
            style={styles.emptyIllustration}
            resizeMode="contain"
          />
          <Text style={styles.emptyTitle}>Aucun entretien</Text>
          <Text style={styles.emptyDescription}>
            Enregistrez votre première opération de maintenance pour commencer.
          </Text>
          <AppButton
            title="Ajouter un entretien"
            onPress={() => navigation.navigate('AddMaintenance', { vehicleId })}
            style={styles.emptyBtn}
          />
        </View>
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
                <Pressable
                  key={record.id}
                  onPress={() => navigation.navigate('MaintenanceDetails', { maintenanceId: record.id })}
                  style={({ pressed }) => [styles.cardWrapper, pressed && styles.pressed]}
                >
                  <AppCard style={styles.card} padding="medium">
                    <View style={styles.icon}>
                      <Ionicons color={colors.secondary} name="construct-outline" size={24} />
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
                    <Ionicons color={colors.border} name="chevron-forward" size={20} />
                  </AppCard>
                </Pressable>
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
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyIllustration: {
    width: '100%',
    height: 240,
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyDescription: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.lineHeights.body,
  },
  emptyBtn: {
    width: '100%',
  },
  cardWrapper: {
    marginBottom: spacing.sm,
  },
});
