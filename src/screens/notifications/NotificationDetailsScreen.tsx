import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, StateView } from '@/components';
import { useNotifications } from '@/context/NotificationContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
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
            navigation.replace('MainTabs', { screen: 'Notifications' })
          }
          title="Notification introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader onBack={() => navigation.goBack()} title="Détail du rappel" />
      <AppCard style={styles.hero}>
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
          size={46}
        />
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
      </AppCard>
      <AppCard style={styles.details}>
        <Text style={styles.label}>Échéance</Text>
        <Text style={styles.value}>
          {formatDate(notification.scheduledDate)}
        </Text>
        <Text style={styles.label}>Priorité</Text>
        <Text style={styles.value}>
          {notification.priority === 'critical'
            ? 'Critique'
            : notification.priority === 'high'
              ? 'Haute'
              : 'Normale'}
        </Text>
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
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.heading,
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
    gap: spacing.sm,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.body,
    marginBottom: spacing.sm,
  },
});
