import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View, Image } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseAdded'>;

export function ExpenseAddedScreen({ navigation, route }: Props) {
  const { expenses, vehicles } = useAppData();

  const record = expenses.find((r) => r.id === route.params.expenseId);
  const vehicle = vehicles.find((v) => v.id === record?.vehicleId);

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        title=""
        onBack={() => navigation.navigate('ExpensesList')}
      />
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark" size={60} color={colors.white} />
        </View>

        <Text style={styles.title}>Dépense ajoutée !</Text>
        
        <Text style={styles.description}>
          La dépense a été enregistrée et rattachée avec succès au véhicule.
        </Text>

        {record && (
          <AppCard style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryIconWrap}>
                <Ionicons name="pricetag-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.summaryTexts}>
                <Text style={styles.summaryType}>{record.category}</Text>
                <Text style={styles.summarySubtitle}>
                  {record.title || 'Aucun titre spécifié'}
                </Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Ionicons name="car-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.summaryValue}>
                {vehicle ? vehicleName(vehicle.brand, vehicle.model) : '-'}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.summaryValue}>
                Date : {formatDate(record.date)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Ionicons name="cash-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.summaryValue}>
                Montant : {record.amount.toFixed(2)} DH
              </Text>
            </View>
          </AppCard>
        )}
      </View>

      <View style={styles.actions}>
        <AppButton
          title="Retour à mes dépenses"
          variant="outline"
          onPress={() => navigation.navigate('ExpensesList')}
        />
        <AppButton
          title="Ajouter une autre dépense"
          onPress={() => navigation.replace('AddExpense')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: radii.round,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    lineHeight: typography.lineHeights.body,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  summaryCard: {
    width: '100%',
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTexts: {
    flex: 1,
  },
  summaryType: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  summarySubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  actions: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
});
