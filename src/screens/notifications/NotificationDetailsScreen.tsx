import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Badge, Screen, StateView } from '@/components';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate } from '@/utils/date';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationDetails'>;

export function NotificationDetailsScreen({ navigation, route }: Props) {
  const { markAsRead, notifications } = useNotifications();
  const notification = notifications.find(
    (item) => item.id === route.params.notificationId,
  );

  useEffect(() => {
    if (notification?.status === 'unread') {
      void markAsRead(notification.id);
    }
  }, [markAsRead, notification]);

  if (!notification) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour aux notifications"
          description="Ce rappel a peut-être été supprimé ou résolu."
          onAction={() =>
            navigation.replace('MainTabs', { screen: 'Dashboard' })
          }
          title="Notification introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  // Setup priority label & badge variant
  let badgeLabel = 'Priorité normale';
  let badgeVariant: BadgeVariant = 'info';
  if (notification.priority === 'critical') {
    badgeLabel = 'Priorité critique';
    badgeVariant = 'danger';
  } else if (notification.priority === 'high') {
    badgeLabel = 'Priorité haute';
    badgeVariant = 'warning';
  }

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Détail du rappel"
        align="center"
      />
      <AppCard style={styles.hero} padding="large">
        <View
          style={[
            styles.iconContainer,
            notification.priority === 'critical'
              ? styles.iconCritical
              : notification.priority === 'high'
                ? styles.iconHigh
                : styles.iconNormal,
          ]}
        >
          <Ionicons
            color={
              notification.priority === 'critical'
                ? colors.danger
                : notification.priority === 'high'
                  ? colors.warning
                  : colors.primary
            }
            name={
              notification.type === 'document'
                ? 'document-text-outline'
                : 'construct-outline'
            }
            size={40}
          />
        </View>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
      </AppCard>

      <AppCard style={styles.details} padding="large">
        <View style={styles.detailRow}>
          <Text style={styles.label}>Date d'échéance</Text>
          <Text style={styles.value}>
            {formatDate(notification.scheduledDate)}
          </Text>
        </View>
        <View style={[styles.detailRow, styles.lastRow]}>
          <Text style={styles.label}>Niveau d'alerte</Text>
          <Badge label={badgeLabel} variant={badgeVariant} style={styles.badge} />
        </View>
      </AppCard>

      <AppButton
        onPress={() =>
          notification.type === 'document'
            ? navigation.navigate('ViewDocument', {
                documentId: notification.relatedItemId,
              })
            : navigation.navigate('MaintenanceList', {
                vehicleId: notification.vehicleId,
              })
        }
        title={
          notification.type === 'document'
            ? 'Voir le document'
            : 'Voir les entretiens'
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.card,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 80,
    justifyContent: 'center',
    width: 80,
    marginBottom: spacing.xs,
  },
  iconCritical: {
    backgroundColor: colors.dangerSoft,
  },
  iconHigh: {
    backgroundColor: colors.warningSoft,
  },
  iconNormal: {
    backgroundColor: colors.primarySoft,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  message: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
  details: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  detailRow: {
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(13, 43, 69, 0.05)',
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  lastRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  badge: {
    marginTop: 2,
  },
});
