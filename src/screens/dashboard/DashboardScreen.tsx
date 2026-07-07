import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  Badge,
  Screen,
  StateView,
  StatCard,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import { daysUntil, formatDate, getDocumentStatus } from '@/utils/date';

/* eslint-disable @typescript-eslint/no-require-imports */
const heroImage = require('@/assets/images/dashboard-hero.png') as number;
const emptyImage = require('@/assets/images/dashboard-empty.png') as number;
/* eslint-enable @typescript-eslint/no-require-imports */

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

  // ─── Loading ────────────────────────────────────────────────────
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

  // ─── Error ──────────────────────────────────────────────────────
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

  // ─── Derived data ───────────────────────────────────────────────
  const expiredDocuments = documents.filter(
    (document) => getDocumentStatus(document.expirationDate) === 'expired',
  ).length;

  const expiringSoonDocs = documents.filter(
    (document) => getDocumentStatus(document.expirationDate) === 'expiringSoon',
  ).length;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyExpenses = expenses
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((total, expense) => total + expense.amount, 0);

  const hasVehicles = vehicles.length > 0;

  // ─── Render ─────────────────────────────────────────────────────
  return (
    <Screen>
      {/* ── Custom Dashboard Header ─────────────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.headerLogo}>
          Wra<Text style={styles.headerLogoAccent}>9</Text>i
        </Text>

        <View style={styles.headerRight}>
          <Pressable
            accessibilityLabel="Recherche"
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="search-outline" size={20} />
          </Pressable>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={() =>
              navigation.navigate('MainTabs', { screen: 'Documents' })
            }
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="notifications-outline" size={20} />
            {notifications.length > 0 ? (
              <View style={styles.notifDot} />
            ) : null}
          </Pressable>
        </View>
      </View>

      {/* ── Hero Section ────────────────────────────────────────── */}
      {hasVehicles ? (
        <View style={styles.heroContainer}>
          <Image
            resizeMode="cover"
            source={heroImage}
            style={styles.heroImage}
          />
        </View>
      ) : null}

      {/* ── Empty State (no vehicles) ───────────────────────────── */}
      {!hasVehicles ? (
        <View style={styles.emptyBlock}>
          <Image
            resizeMode="contain"
            source={emptyImage}
            style={styles.emptyImage}
          />
          <Text style={styles.emptyTitle}>Aucun véhicule</Text>
          <Text style={styles.emptyDescription}>
            Vous n'avez ajouté aucun véhicule pour le moment.{'\n'}
            Ajoutez votre premier véhicule pour commencer{'\n'}
            à gérer vos documents, entretiens et dépenses.
          </Text>
          <AppButton
            rightIcon={
              <Ionicons color={colors.white} name="add" size={20} />
            }
            onPress={() => navigation.navigate('ChooseVehicleType')}
            title="Ajouter mon premier véhicule"
            style={styles.emptyButton}
          />
        </View>
      ) : null}

      {/* ── Stat Cards (2×2 grid) ───────────────────────────────── */}
      <View style={styles.statsGrid}>
        <StatCard
          actionLabel={hasVehicles ? 'Voir mes véhicules' : 'Ajouter un véhicule'}
          icon={<Ionicons color={colors.primary} name="car-outline" size={22} />}
          label="Total véhicules"
          onPress={() =>
            hasVehicles
              ? navigation.navigate('MainTabs', { screen: 'Vehicles' })
              : navigation.navigate('ChooseVehicleType')
          }
          style={styles.statCard}
          value={vehicles.length}
        />
        <StatCard
          accent="danger"
          actionLabel="Voir les documents"
          icon={
            <Ionicons
              color={colors.danger}
              name="document-text-outline"
              size={22}
            />
          }
          label="Documents expirés"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
          style={styles.statCard}
          value={expiredDocuments}
        />
        <StatCard
          accent="warning"
          actionLabel="Voir les rappels"
          icon={
            <Ionicons color={colors.warning} name="time-outline" size={22} />
          }
          label="Bientôt expirés"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
          style={styles.statCard}
          value={expiringSoonDocs}
        />
        <StatCard
          accent="secondary"
          actionLabel="Voir les entretiens"
          icon={
            <Ionicons color={colors.secondary} name="construct-outline" size={22} />
          }
          label="Entretiens"
          onPress={() => (navigation as any).navigate('MaintenanceList')}
          style={styles.statCard}
          value={maintenance.length}
        />
      </View>

      {/* ── Expenses Widget ─────────────────────────────────────── */}
      {hasVehicles ? (
        <AppCard padding="large" style={styles.expenseCard}>
          <View style={styles.expenseContent}>
            <View style={styles.expenseLeft}>
              <Text style={styles.expenseLabel}>Dépenses ce mois</Text>
              <Text style={styles.expenseAmount}>
                {monthlyExpenses.toLocaleString('fr-FR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}{' '}
                <Text style={styles.expenseCurrency}>DH</Text>
              </Text>
              <View style={styles.expenseTrend}>
                <Ionicons name="arrow-down" size={14} color={colors.success} />
                <Text style={styles.expenseTrendValue}>12%</Text>
                <Text style={styles.expenseTrendText}>par rapport au mois dernier</Text>
              </View>
              <Pressable
                onPress={() => navigation.navigate('ExpensesList')}
                style={styles.expenseLink}
              >
                <Text style={styles.expenseLinkText}>Voir les dépenses</Text>
                <Ionicons color={colors.textSecondary} name="chevron-forward" size={14} />
              </Pressable>
            </View>

            {/* Circular budget ring (pure RN, no SVG) */}
            <View style={styles.budgetRing}>
              <View style={styles.budgetRingOuter}>
                <View style={styles.budgetRingInner}>
                  <Text style={styles.budgetAmount}>
                    {monthlyExpenses.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} DH
                  </Text>
                  <Text style={styles.budgetUnit}>/ 2 000 DH</Text>
                </View>
              </View>
              <Text style={styles.budgetLabel}>Budget mensuel</Text>
            </View>
          </View>
        </AppCard>
      ) : null}

      {/* ── Reminders Section ───────────────────────────────────── */}
      {hasVehicles ? (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Rappels à venir</Text>
            {notifications.length > 0 ? (
              <Pressable
                onPress={() =>
                  navigation.navigate('MainTabs', { screen: 'Documents' })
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
              let badgeLabel = 'Rappel';
              let badgeVariant: BadgeVariant = 'info';

              if (notification.priority === 'critical') {
                badgeLabel = 'Urgent';
                badgeVariant = 'danger';
              } else if (notification.priority === 'high') {
                badgeLabel = 'Important';
                badgeVariant = 'warning';
              }

              // Try to compute "Dans X jours" from the scheduled date
              const days = daysUntil(notification.scheduledDate);
              const daysLabel =
                days <= 0
                  ? 'Aujourd\'hui'
                  : days === 1
                    ? 'Demain'
                    : `Dans ${days} jours`;

              return (
                <AppCard
                  key={notification.id}
                  onPress={() =>
                    navigation.navigate('NotificationDetails', {
                      notificationId: notification.id,
                    })
                  }
                  padding="medium"
                  style={styles.reminderCard}
                >
                  <View style={styles.reminderRow}>
                    <View style={styles.reminderIcon}>
                      <Ionicons
                        color={colors.primary}
                        name={
                          notification.type === 'document'
                            ? 'document-text-outline'
                            : 'construct-outline'
                        }
                        size={20}
                      />
                    </View>
                    <View style={styles.reminderInfo}>
                      <Text numberOfLines={1} style={styles.reminderTitle}>
                        {notification.title}
                      </Text>
                      <Text numberOfLines={1} style={styles.reminderText}>
                        {notification.message}
                      </Text>
                    </View>
                    <Badge
                      label={daysLabel}
                      variant={badgeVariant}
                    />
                  </View>
                </AppCard>
              );
            })
          )}
        </>
      ) : (
        /* ── Empty state tip card ───────────────────────────────── */
        <AppCard padding="large" style={styles.tipCardWrapper}>
          <View style={styles.tipCardContent}>
            <View style={styles.tipIcon}>
              <Ionicons color={colors.primary} name="shield-checkmark-outline" size={24} />
            </View>
            <View style={styles.tipCopy}>
              <Text style={styles.tipTitle}>Ne manquez rien d'important</Text>
              <Text style={styles.tipDescription}>
                Ajoutez votre véhicule pour recevoir des rappels{'\n'}
                et ne jamais manquer une échéance.
              </Text>
            </View>
          </View>
          <View style={styles.tipPagination}>
            <View style={[styles.tipDot, styles.tipDotActive]} />
            <View style={styles.tipDot} />
            <View style={styles.tipDot} />
          </View>
        </AppCard>
      )}
    </Screen>
  );
}

// ── Styles ────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  // Header
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  headerIconBtn: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...shadows.soft,
  },
  headerRight: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerLogo: {
    color: '#0f172a',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerLogoAccent: {
    color: colors.success,
  },
  notifDot: {
    backgroundColor: colors.secondary,
    borderRadius: 5,
    height: 10,
    position: 'absolute',
    right: 10,
    top: 10,
    width: 10,
  },

  // Hero
  heroContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroTextBlock: {
    width: '60%',
    zIndex: 1,
  },
  heroTitle: {
    color: '#0f172a',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  heroSubtitle: {
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
  },
  heroImage: {
    height: 180,
    width: '95%',
  },

  // Empty state
  emptyBlock: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  emptyImage: {
    width: 280,
    height: 180,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: spacing.sm,
    width: '100%',
  },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flexBasis: '47%',
  },

  // Expense widget
  expenseCard: {
    gap: spacing.sm,
  },
  expenseContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expenseLeft: {
    flex: 1,
    gap: spacing.sm,
  },
  expenseLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  expenseAmount: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
  },
  expenseCurrency: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
  expenseTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.xs,
  },
  expenseTrendValue: {
    color: colors.success,
    fontSize: 12,
    fontWeight: '600',
  },
  expenseTrendText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  expenseLink: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
    alignSelf: 'flex-start',
  },
  expenseLinkText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },

  // Budget ring (simplified, pure RN)
  budgetRing: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetRingOuter: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: 999,
    borderWidth: 5,
    height: 90,
    justifyContent: 'center',
    width: 90,
  },
  budgetRingInner: {
    alignItems: 'center',
  },
  budgetAmount: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  budgetUnit: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  budgetLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },

  // Reminders section
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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

  // Reminder cards
  reminderEmpty: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  reminderCard: {
    borderRadius: radii.card,
  },
  reminderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  reminderIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  reminderInfo: {
    flex: 1,
    gap: 2,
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

  // Tip card (empty state)
  tipCardWrapper: {
    gap: spacing.md,
  },
  tipCardContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  tipCopy: {
    flex: 1,
    gap: 4,
  },
  tipTitle: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  tipDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  tipPagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    paddingTop: spacing.xs,
  },
  tipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.borderStrong,
  },
  tipDotActive: {
    backgroundColor: colors.primary,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
