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
    loading,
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
            onPress={() => navigation.navigate('GlobalSearch')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="search-outline" size={20} />
          </Pressable>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('NotificationsList')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="notifications-outline" size={20} />
            {notifications.filter((n) => n.status === 'unread').length > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {notifications.filter((n) => n.status === 'unread').length > 99
                    ? '99+'
                    : notifications.filter((n) => n.status === 'unread').length}
                </Text>
              </View>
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
            Ajoutez un véhicule pour commencer à gérer vos documents.
          </Text>
          <AppButton
            rightIcon={
              <Ionicons color={colors.white} name="add" size={20} />
            }
            onPress={() => navigation.navigate('ChooseVehicleType')}
            title="Ajouter un véhicule"
            style={styles.emptyButton}
          />
        </View>
      ) : null}

      {/* ── Stat Cards (2 grid columns) ───────────────────────── */}
      <View style={styles.statsGrid}>
        <StatCard
          actionLabel={hasVehicles ? 'Voir mes véhicules' : 'Ajouter un véhicule'}
          icon={<Ionicons color={colors.primary} name="car-outline" size={22} />}
          label="Véhicules"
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
      </View>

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
                        name="document-text-outline"
                        size={20}
                      />
                    </View>
                    <View style={styles.reminderCopy}>
                      <View style={styles.reminderTitleRow}>
                        <Text numberOfLines={1} style={styles.reminderTitle}>
                          {notification.title}
                        </Text>
                        <Badge label={badgeLabel} variant={badgeVariant} />
                      </View>
                      <Text numberOfLines={1} style={styles.reminderText}>
                        {notification.message}
                      </Text>
                      <Text style={styles.reminderDate}>
                        {daysLabel} • {formatDate(notification.scheduledDate)}
                      </Text>
                    </View>
                  </View>
                </AppCard>
              );
            })
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  headerLogo: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    letterSpacing: -0.5,
  },
  headerLogoAccent: {
    color: colors.primary,
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerIconBtn: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    position: 'relative',
    width: 38,
  },
  notifBadge: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 3,
    position: 'absolute',
    right: -3,
    top: -3,
  },
  notifBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  heroContainer: {
    borderRadius: radii.md,
    height: 120,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  emptyBlock: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    marginBottom: spacing.md,
    padding: spacing.lg,
  },
  emptyImage: {
    height: 100,
    marginBottom: spacing.md,
    width: 140,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: 18,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  emptyButton: {
    width: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  statCard: {
    flex: 1,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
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
    fontWeight: typography.weights.semibold,
  },
  reminderEmpty: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  reminderCopy: {
    flex: 1,
    gap: 2,
  },
  reminderTitle: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  reminderText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  reminderCard: {
    marginBottom: spacing.sm,
  },
  reminderRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  reminderIcon: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.sm,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  reminderTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  reminderDate: {
    color: colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
});
