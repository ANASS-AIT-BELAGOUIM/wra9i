import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  Badge,
  Screen,
  StateView,
} from '@/components';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate } from '@/utils/date';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'NotificationDetails'
>;

export function NotificationDetailsScreen({ navigation, route }: Props) {
  const { notifications } = useNotifications();
  const notification = notifications.find(
    (item) => item.id === route.params.notificationId,
  );

  if (!notification) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour aux notifications"
          description="Cette notification n'existe plus."
          onAction={() => navigation.goBack()}
          title="Notification introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  let badgeLabel = 'Rappel';
  let badgeVariant: BadgeVariant = 'info';
  if (notification.priority === 'critical') {
    badgeLabel = 'Urgent';
    badgeVariant = 'danger';
  } else if (notification.priority === 'high') {
    badgeLabel = 'Important';
    badgeVariant = 'warning';
  }

  return (
    <Screen>
      <AppHeader onBack={() => navigation.goBack()} title="Détail du rappel" />

      <AppCard style={styles.hero} padding="large">
        <View
          style={[
            styles.icon,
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
            name="document-text-outline"
            size={28}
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
          navigation.navigate('ViewDocument', {
            documentId: notification.relatedItemId,
          })
        }
        title="Voir le document"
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
  icon: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 56,
    justifyContent: 'center',
    width: 56,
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
    fontSize: typography.sizes.title,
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
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.sm,
  },
  lastRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  badge: {
    alignSelf: 'auto',
  },
});
