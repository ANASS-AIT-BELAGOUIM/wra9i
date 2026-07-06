import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components';
import {
  useNotifications,
  type AppNotification,
  type AppNotificationType,
} from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationsList'>;
type FilterTab = 'all' | 'unread' | 'alerts' | 'reminders';
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const emptyHero = require('../../assets/images/notifications-empty-hero.png');

const tabs: Array<{ icon: IoniconName; key: FilterTab; label: string }> = [
  { icon: 'notifications-outline', key: 'all', label: 'Toutes' },
  { icon: 'mail-outline', key: 'unread', label: 'Non lues' },
  { icon: 'warning-outline', key: 'alerts', label: 'Alertes' },
  { icon: 'calendar-outline', key: 'reminders', label: 'Rappels' },
];

const typeStyles: Record<
  AppNotificationType,
  { background: string; color: string; icon: IoniconName }
> = {
  alert: {
    background: colors.dangerSoft,
    color: colors.danger,
    icon: 'warning-outline',
  },
  reminder: {
    background: colors.warningSoft,
    color: '#F28C00',
    icon: 'calendar-outline',
  },
};

export function NotificationsListScreen({ navigation }: Props) {
  const { markAsRead, notifications } = useNotifications();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [showTabs, setShowTabs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const visibleNotifications = useMemo(
    () =>
      notifications.filter((notification) => {
        if (activeTab === 'unread') return notification.unread;
        if (activeTab === 'alerts') return notification.type === 'alert';
        if (activeTab === 'reminders') return notification.type === 'reminder';
        return true;
      }),
    [activeTab, notifications],
  );

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="chevron-back-outline"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Notifications</Text>
        <Pressable
          accessibilityLabel="Filtrer"
          accessibilityRole="button"
          onPress={() => setShowTabs((visible) => !visible)}
          style={({ pressed }) => [
            styles.filterButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color="#8154FF" name="filter-outline" size={18} />
          <Text style={styles.filterText}>Filtrer</Text>
        </Pressable>
      </View>

      {showTabs ? (
        <ScrollView
          style={{ flexGrow: 0, height: 32, minHeight: 32, marginBottom: 0 }}
          contentContainerStyle={styles.tabs}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {tabs.map((tab) => {
            const active = tab.key === activeTab;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <Ionicons
                  color={active ? '#8154FF' : '#5874A3'}
                  name={tab.icon}
                  size={18}
                />
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {notifications.length === 0 ? (
        <EmptyNotifications loading={refreshing} onRefresh={refresh} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          {visibleNotifications.length ? (
            visibleNotifications.map((notification) => (
              <NotificationCard
                key={notification.id}
                notification={notification}
                onPress={() => {
                  markAsRead(notification.id);
                  navigation.navigate('NotificationDetails', {
                    notificationId: notification.id,
                  });
                }}
              />
            ))
          ) : (
            <View style={styles.noFilteredResults}>
              <Ionicons color="#91A2BE" name="notifications-off-outline" size={44} />
              <Text style={styles.noFilteredTitle}>Aucune notification ici</Text>
              <Text style={styles.noFilteredText}>
                Choisissez un autre filtre pour afficher vos notifications.
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

function EmptyNotifications({
  loading,
  onRefresh,
}: {
  loading: boolean;
  onRefresh: () => void;
}) {
  return (
    <ScrollView
      contentContainerStyle={styles.emptyContent}
      showsVerticalScrollIndicator={false}
    >
      <Image
        accessibilityLabel="Cloche de notification"
        resizeMode="contain"
        source={emptyHero}
        style={styles.emptyHero}
      />
      <Text style={styles.emptyTitle}>Aucune notification</Text>
      <Text style={styles.emptyText}>
        Vous n’avez aucune notification pour le moment.{'\n'}
        Les rappels apparaîtront selon vos vraies échéances.
      </Text>
      <AppButton
        leftIcon={
          <Ionicons color={colors.primary} name="refresh-outline" size={20} />
        }
        loading={loading}
        onPress={onRefresh}
        style={styles.refreshButton}
        title="Actualiser"
        variant="outline"
      />
    </ScrollView>
  );
}

function NotificationCard({
  notification,
  onPress,
}: {
  notification: AppNotification;
  onPress: () => void;
}) {
  const config = typeStyles[notification.type];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.notificationCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: config.background }]}>
        <Ionicons color={config.color} name={config.icon} size={26} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.cardTitleRow}>
          <Text numberOfLines={2} style={styles.cardTitle}>
            {notification.title}
          </Text>
          {notification.unread ? (
            <View style={[styles.unreadDot, { backgroundColor: config.color }]} />
          ) : null}
        </View>
        <Text numberOfLines={3} style={styles.cardDescription}>
          {notification.description}
        </Text>
        <View style={styles.cardFooter}>
          <View style={[styles.tag, { backgroundColor: config.background }]}>
            <Text style={[styles.tagText, { color: config.color }]}>
              {notification.tag}
            </Text>
          </View>
          <Text style={styles.dateText}>{formatDate(notification.createdAt)}</Text>
        </View>
      </View>
      <Ionicons color="#5874A3" name="chevron-forward" size={21} />
    </Pressable>
  );
}

function HeaderButton({
  accessibilityLabel,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  icon: IoniconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={25} />
    </Pressable>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: '#F4F0FF',
    borderColor: '#E8E1FF',
    borderRadius: radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    height: 38,
    paddingHorizontal: spacing.sm,
  },
  filterText: {
    color: '#0B2B5A',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  tabs: {
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
  },
  tab: {
    alignItems: 'center',
    borderRadius: radii.round,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    height: 32,
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: '#F4F0FF',
  },
  tabText: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  tabTextActive: {
    color: '#8154FF',
  },
  listContent: {
    gap: spacing.mdSm,
    paddingHorizontal: spacing.md,
    paddingTop: 15,
    paddingBottom: spacing.xxl,
  },
  notificationCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  cardBody: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  cardTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  cardTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  unreadDot: {
    borderRadius: radii.round,
    height: 8,
    width: 8,
  },
  cardDescription: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  cardFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  tag: {
    borderRadius: radii.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  dateText: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
  },
  emptyContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: spacing.xxxl,
    paddingHorizontal: spacing.lg,
  },
  emptyHero: {
    height: 260,
    width: 260,
  },
  emptyTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    color: '#5874A3',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  refreshButton: {
    borderRadius: radii.md,
    marginTop: spacing.lg,
    minWidth: 180,
  },
  noFilteredResults: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxxl,
  },
  noFilteredTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  noFilteredText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
