import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, AppInput, Screen, StateView } from '@/components';
import { useExpenses } from '@/context/ExpenseContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'ExpensesList'>;

export function ExpensesListScreen({ navigation, route }: Props) {
  const { deleteExpense, error, expenses, loading, retry } = useExpenses();
  const { vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const vehicleId = route.params?.vehicleId;
  const scopedRecords = expenses.filter(
    (expense) => !vehicleId || expense.vehicleId === vehicleId,
  );
  const records = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    return scopedRecords
      .filter((expense) => {
        const vehicle = vehicles.find((item) => item.id === expense.vehicleId);
        return (
          !normalized ||
          [
            expense.title,
            expense.category,
            expense.notes,
            expense.amount.toString(),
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
  const total = scopedRecords.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );

  const confirmDelete = (id: string) => {
    Alert.alert('Supprimer la dépense', 'Les statistiques seront mises à jour.', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          void deleteExpense(id).catch(() =>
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
            accessibilityLabel="Ajouter une dépense"
            onPress={() => navigation.navigate('AddExpense', { vehicleId })}
            style={styles.addButton}
          >
            <Ionicons color={colors.white} name="add" size={24} />
          </Pressable>
        }
        onBack={() => navigation.goBack()}
        subtitle={`Total : ${total.toFixed(2)} DH`}
        title="Dépenses"
      />
      {loading ? (
        <StateView description="Chargement des dépenses." loading title="Chargement" />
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
          actionLabel="Ajouter une dépense"
          description="Enregistrez votre première dépense véhicule."
          icon="wallet-outline"
          onAction={() => navigation.navigate('AddExpense', { vehicleId })}
          title="Aucune dépense"
        />
      ) : (
        <>
          <AppInput
            leftAccessory={
              <Ionicons color={colors.textMuted} name="search-outline" size={20} />
            }
            onChangeText={setQuery}
            placeholder="Rechercher une dépense"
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
            records.map((expense) => {
              const vehicle = vehicles.find(
                (item) => item.id === expense.vehicleId,
              );
              return (
                <AppCard key={expense.id} style={styles.card}>
              <View style={styles.icon}>
                <Ionicons color={colors.warning} name="wallet-outline" size={24} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.title}>
                  {expense.title || expense.category}
                </Text>
                <Text style={styles.meta}>
                  {vehicle
                    ? vehicleName(vehicle.brand, vehicle.model)
                    : 'Véhicule introuvable'}
                </Text>
                <Text style={styles.meta}>{formatDate(expense.date)}</Text>
              </View>
              <Text style={styles.amount}>{expense.amount.toFixed(2)} DH</Text>
              <Pressable
                accessibilityLabel="Modifier la dépense"
                hitSlop={8}
                onPress={() =>
                  navigation.navigate('EditExpense', { expenseId: expense.id })
                }
              >
                <Ionicons color={colors.primary} name="create-outline" size={21} />
              </Pressable>
              <Pressable
                accessibilityLabel="Supprimer la dépense"
                hitSlop={8}
                onPress={() => confirmDelete(expense.id)}
              >
                <Ionicons color={colors.danger} name="trash-outline" size={21} />
              </Pressable>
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
    borderRadius: radii.button,
    height: componentSizes.iconButton,
    justifyContent: 'center',
    width: componentSizes.iconButton,
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.warningSoft,
    borderRadius: radii.sm,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  meta: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  amount: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
});
