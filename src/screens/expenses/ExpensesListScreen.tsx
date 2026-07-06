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
            style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.white} name="add" size={24} />
          </Pressable>
        }
        onBack={() => navigation.goBack()}
        subtitle={`Total : ${total.toFixed(0)} DH`}
        title="Dépenses"
        align="center"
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
          description="Enregistrez votre première dépense véhicule pour commencer."
          icon="wallet-outline"
          onAction={() => navigation.navigate('AddExpense', { vehicleId })}
          title="Aucune dépense"
        />
      ) : (
        <>
          <AppInput
            leftAccessory={
              <Ionicons color={colors.textSecondary} name="search-outline" size={18} />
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
                <AppCard key={expense.id} style={styles.card} padding="medium">
                  <View style={styles.icon}>
                    <Ionicons color={colors.warning} name="wallet-outline" size={22} />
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
                    <Text style={styles.subMeta}>{formatDate(expense.date)}</Text>
                  </View>
                  <View style={styles.rightSection}>
                    <Text style={styles.amount}>{expense.amount.toFixed(0)} DH</Text>
                    <View style={styles.actions}>
                      <Pressable
                        accessibilityLabel="Modifier la dépense"
                        hitSlop={8}
                        onPress={() =>
                          navigation.navigate('EditExpense', { expenseId: expense.id })
                        }
                        style={({ pressed }) => [styles.actionBtn, styles.editBtn, pressed && styles.actionPressed]}
                      >
                        <Ionicons color={colors.primary} name="create-outline" size={16} />
                      </Pressable>
                      <Pressable
                        accessibilityLabel="Supprimer la dépense"
                        hitSlop={8}
                        onPress={() => confirmDelete(expense.id)}
                        style={({ pressed }) => [styles.actionBtn, styles.deleteBtn, pressed && styles.actionPressed]}
                      >
                        <Ionicons color={colors.danger} name="trash-outline" size={16} />
                      </Pressable>
                    </View>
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
    backgroundColor: colors.warningSoft,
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
  rightSection: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  amount: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  actionBtn: {
    height: 30,
    width: 30,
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
