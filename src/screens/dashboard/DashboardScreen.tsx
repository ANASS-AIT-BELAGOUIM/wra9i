import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  Screen,
  StateView,
  StatCard,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { getDocumentStatus } from '@/utils/date';

export function DashboardScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const {
    documents,
    error,
    expenses,
    loading,
    maintenance,
    retry,
    vehicles,
  } = useAppData();
  const { notifications } = useNotifications();

  if (loading) {
    return (
      <Screen>
        <StateView
          description="Vos informations locales sont en cours de chargement."
          loading
          title="Chargement"
        />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <StateView
          actionLabel="Réessayer"
          description={error}
          icon="alert-circle-outline"
          onAction={() => void retry()}
          title="Impossible de charger vos données"
          tone="error"
        />
      </Screen>
    );
  }

  const expiredDocuments = documents.filter(
    (document) => getDocumentStatus(document.expirationDate) === 'expired',
  ).length;
  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyExpenses = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((total, expense) => total + expense.amount, 0);

  return (
    <Screen>
      <AppHeader
        subtitle="Vos informations importantes en un coup d’œil."
        title="Tableau de bord"
      />

      {vehicles.length === 0 ? (
        <StateView
          actionLabel="Ajouter un véhicule"
          description="Ajoutez votre premier véhicule pour organiser ses documents, entretiens et dépenses."
          icon="car-sport-outline"
          onAction={() => navigation.navigate('ChooseVehicleType')}
          title="Aucun véhicule"
        />
      ) : (
        <>
          <View style={styles.stats}>
            <StatCard
              icon={<Ionicons color={colors.primary} name="car-outline" size={20} />}
              label="Véhicules"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Vehicles' })
              }
              style={styles.stat}
              value={vehicles.length}
            />
            <StatCard
              accent="danger"
              icon={
                <Ionicons
                  color={colors.danger}
                  name="alert-circle-outline"
                  size={20}
                />
              }
              label="Documents expirés"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
              style={styles.stat}
              value={expiredDocuments}
            />
            <StatCard
              accent="secondary"
              icon={
                <Ionicons color={colors.secondary} name="construct-outline" size={20} />
              }
              label="Entretiens"
              onPress={() => navigation.navigate('MaintenanceList')}
              style={styles.stat}
              value={maintenance.length}
            />
            <StatCard
              accent="warning"
              helperText="ce mois"
              icon={
                <Ionicons color={colors.warning} name="wallet-outline" size={20} />
              }
              label="Dépenses"
              onPress={() => navigation.navigate('ExpensesList')}
              style={styles.stat}
              value={`${monthlyExpenses.toFixed(2)} DH`}
            />
          </View>

          <Text style={styles.sectionTitle}>Actions rapides</Text>
          <AppCard style={styles.actions}>
            <AppButton
              leftIcon={
                <Ionicons color={colors.white} name="document-text-outline" size={20} />
              }
              onPress={() => navigation.navigate('AddDocument')}
              title="Ajouter un document"
            />
            <View style={styles.secondaryActions}>
              <AppButton
                fullWidth={false}
                onPress={() => navigation.navigate('AddMaintenance')}
                style={styles.secondaryButton}
                title="Entretien"
                variant="outline"
              />
              <AppButton
                fullWidth={false}
                onPress={() => navigation.navigate('AddExpense')}
                style={styles.secondaryButton}
                title="Dépense"
                variant="outline"
              />
            </View>
          </AppCard>

          <Text style={styles.sectionTitle}>Prochains rappels</Text>
          {notifications.length === 0 ? (
            <AppCard style={styles.reminder}>
              <Ionicons
                color={colors.secondary}
                name="checkmark-circle-outline"
                size={28}
              />
              <View style={styles.reminderCopy}>
                <Text style={styles.reminderTitle}>Tout est à jour</Text>
                <Text style={styles.reminderText}>
                  Aucun rappel urgent pour le moment.
                </Text>
              </View>
            </AppCard>
          ) : (
            notifications.slice(0, 3).map((notification) => (
              <AppCard
                key={notification.id}
                onPress={() =>
                  navigation.navigate('NotificationDetails', {
                    notificationId: notification.id,
                  })
                }
                style={styles.reminder}
              >
                <Ionicons
                  color={
                    notification.priority === 'critical'
                      ? colors.danger
                      : colors.warning
                  }
                  name="notifications-outline"
                  size={26}
                />
                <View style={styles.reminderCopy}>
                  <Text style={styles.reminderTitle}>{notification.title}</Text>
                  <Text numberOfLines={2} style={styles.reminderText}>
                    {notification.message}
                  </Text>
                </View>
              </AppCard>
            ))
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  stat: {
    flexBasis: '46%',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
  },
  actions: {
    gap: spacing.md,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryButton: {
    flex: 1,
  },
  reminder: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  reminderCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  reminderTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  reminderText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
});
