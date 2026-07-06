import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, AppInput, Screen, StateView } from '@/components';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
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
            style={[styles.filter, filter === item.key && styles.filterSelected]}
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
          <Ionicons color={colors.textMuted} name="search-outline" size={20} />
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
        visible.map((notification) => (
          <AppCard
            key={notification.id}
            onPress={() => {
              void markAsRead(notification.id);
              navigation.navigate('NotificationDetails', {
                notificationId: notification.id,
              });
            }}
            style={styles.card}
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
                size={24}
              />
            </View>
            <View style={styles.copy}>
              <View style={styles.titleRow}>
                <Text style={styles.title}>{notification.title}</Text>
                {notification.status === 'unread' ? (
                  <View style={styles.unread} />
                ) : null}
              </View>
              <Text numberOfLines={2} style={styles.message}>
                {notification.message}
              </Text>
              <Text style={styles.date}>
                {formatDate(notification.scheduledDate)}
              </Text>
            </View>
          </AppCard>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filter: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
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
  },
  filterTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  card: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  icon: {
    alignItems: 'center',
    borderRadius: radii.sm,
    height: 48,
    justifyContent: 'center',
    width: 48,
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
    gap: spacing.xs,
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
    fontWeight: typography.weights.semibold,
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
  date: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
  },
});
