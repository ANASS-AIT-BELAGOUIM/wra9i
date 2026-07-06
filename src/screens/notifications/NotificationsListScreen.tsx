import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, AppInput, Badge, Screen, StateView } from '@/components';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate } from '@/utils/date';

type Filter = 'all' | 'unread' | 'document' | 'maintenance';

const filters: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Toutes' },
  { key: 'unread', label: 'Non lues' },
  { key: 'document', label: 'Documents' },
  { key: 'maintenance', label: 'Entretiens' },
];

export function NotificationsListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { error, loading, markAsRead, notifications, retry } = useNotifications();
  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const normalizedQuery = query.trim().toLocaleLowerCase('fr');
  const visible = notifications.filter((notification) => {
    const matchesQuery =
      !normalizedQuery ||
      [notification.title, notification.message, notification.type]
        .join(' ')
        .toLocaleLowerCase('fr')
        .includes(normalizedQuery);
    if (!matchesQuery) return false;
    if (filter === 'unread') return notification.status === 'unread';
    if (filter === 'document' || filter === 'maintenance') {
      return notification.type === filter;
    }
    return true;
  });

  return (
    <Screen>
      <AppHeader
        subtitle={`${notifications.filter((item) => item.status === 'unread').length} non lue${notifications.filter((item) => item.status === 'unread').length > 1 ? 's' : ''}`}
        title="Notifications"
      />
      <View style={styles.filters}>
        {filters.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => setFilter(item.key)}
            style={({ pressed }) => [
              styles.filter,
              filter === item.key && styles.filterSelected,
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === item.key && styles.filterTextSelected,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
      <AppInput
        leftAccessory={
          <Ionicons color={colors.textSecondary} name="search-outline" size={18} />
        }
        onChangeText={setQuery}
        placeholder="Rechercher une notification"
        value={query}
      />
      {loading ? (
        <StateView description="Chargement des rappels." loading title="Chargement" />
      ) : error ? (
        <StateView
          actionLabel="Réessayer"
          description={error}
          icon="alert-circle-outline"
          onAction={() => void retry()}
          title="Notifications indisponibles"
          tone="error"
        />
      ) : notifications.length === 0 ? (
        <StateView
          description="Tout est à jour. Les prochains rappels apparaîtront ici."
          icon="checkmark-circle-outline"
          title="Aucune notification"
          tone="success"
        />
      ) : visible.length === 0 ? (
        <StateView
          actionLabel="Voir toutes"
          description="Aucune notification ne correspond à ce filtre."
          onAction={() => {
            setFilter('all');
            setQuery('');
          }}
          title="Aucun résultat"
        />
      ) : (
        visible.map((notification) => {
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
            <AppCard
              key={notification.id}
              onPress={() => {
                void markAsRead(notification.id);
                navigation.navigate('NotificationDetails', {
                  notificationId: notification.id,
                });
              }}
              style={styles.card}
              padding="medium"
            >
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
                  name={
                    notification.type === 'document'
                      ? 'document-text-outline'
                      : 'construct-outline'
                  }
                  size={22}
                />
              </View>
              <View style={styles.copy}>
                <View style={styles.titleRow}>
                  <Text numberOfLines={1} style={styles.title}>{notification.title}</Text>
                  {notification.status === 'unread' ? (
                    <View style={styles.unread} />
                  ) : null}
                </View>
                <Text numberOfLines={2} style={styles.message}>
                  {notification.message}
                </Text>
                <View style={styles.footerRow}>
                  <Text style={styles.date}>
                    {formatDate(notification.scheduledDate)}
                  </Text>
                  <Badge label={badgeLabel} variant={badgeVariant} />
                </View>
              </View>
            </AppCard>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  filter: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  filterTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  pressed: {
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
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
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
  copy: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  unread: {
    backgroundColor: colors.primary,
    borderRadius: radii.round,
    height: 8,
    width: 8,
  },
  message: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  date: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
  },
});
