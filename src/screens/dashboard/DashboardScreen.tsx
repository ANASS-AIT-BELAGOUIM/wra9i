import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View, Pressable } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  Badge,
  Screen,
  StateView,
  StatCard,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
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
      <View style={styles.headerContainer}>
        <AppHeader
          subtitle="Voici un aperçu de vos véhicules et documents."
          title="Bonjour 👋"
        />
      </View>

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
          <View style={styles.statsGrid}>
            <StatCard
              icon={<Ionicons color={colors.primary} name="car-outline" size={20} />}
              label="Véhicules"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Vehicles' })
              }
              style={styles.statCard}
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
              label="Docs expirés"
              onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
              style={styles.statCard}
              value={expiredDocuments}
            />
            <StatCard
              accent="secondary"
              icon={
                <Ionicons color={colors.secondary} name="construct-outline" size={20} />
              }
              label="Entretiens"
              onPress={() => navigation.navigate('MaintenanceList')}
              style={styles.statCard}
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
              style={styles.statCard}
              value={`${monthlyExpenses.toFixed(0)} DH`}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Actions rapides</Text>
          </View>
          
          <AppCard padding="large" style={styles.actionsCard}>
            <AppButton
              leftIcon={
                <Ionicons color={colors.white} name="document-text-outline" size={20} style={styles.btnIcon} />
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

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rappels à venir</Text>
            {notifications.length > 0 ? (
              <Pressable
                onPress={() =>
                  navigation.navigate('MainTabs', { screen: 'Notifications' })
                }
                style={styles.viewAllBtn}
              >
                <Text style={styles.viewAllText}>Voir tout</Text>
              </Pressable>
            ) : null}
          </View>

          {notifications.length === 0 ? (
            <AppCard padding="large" style={styles.reminderEmpty}>
              <Ionicons
                color={colors.secondary}
                name="checkmark-circle-outline"
                size={24}
              />
              <View style={styles.reminderCopy}>
                <Text style={styles.reminderTitle}>Tout est à jour</Text>
                <Text style={styles.reminderText}>
                  Aucun rappel urgent pour le moment.
                </Text>
              </View>
            </AppCard>
          ) : (
            notifications.slice(0, 3).map((notification) => {
              // Map dynamic badge color
              let badgeLabel = 'Rappel';
              let badgeVariant: BadgeVariant = 'info';
              let accentBarColor: string = colors.primary;

              if (notification.priority === 'critical') {
                badgeLabel = 'Urgent';
                badgeVariant = 'danger';
                accentBarColor = colors.danger;
              } else if (notification.priority === 'high') {
                badgeLabel = 'Important';
                badgeVariant = 'warning';
                accentBarColor = colors.warning;
              }

              return (
                <AppCard
                  key={notification.id}
                  onPress={() =>
                    navigation.navigate('NotificationDetails', {
                      notificationId: notification.id,
                    })
                  }
                  style={styles.reminderCard}
                >
                  <View style={[styles.accentBar, { backgroundColor: accentBarColor }]} />
                  <View style={styles.reminderContent}>
                    <View style={styles.reminderCopy}>
                      <Text style={styles.reminderTitle}>{notification.title}</Text>
                      <Text numberOfLines={1} style={styles.reminderText}>
                        {notification.message}
                      </Text>
                    </View>
                    <Badge label={badgeLabel} variant={badgeVariant} />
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
  headerContainer: {
    marginBottom: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flexBasis: '47%',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  viewAllBtn: {
    paddingVertical: spacing.xs,
  },
  viewAllText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  actionsCard: {
    gap: spacing.md,
  },
  btnIcon: {
    marginRight: 2,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryButton: {
    flex: 1,
  },
  reminderEmpty: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  reminderCard: {
    overflow: 'hidden',
    position: 'relative',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.mdLg,
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },
  reminderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: spacing.sm,
  },
  reminderCopy: {
    flex: 1,
    gap: 2,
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
