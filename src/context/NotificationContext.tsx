import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { useAppData } from './AppDataContext';
import {
  notificationService,
  type AppNotification,
} from '@/services/notificationService';

export type {
  AppNotification,
  AppNotificationPriority,
  AppNotificationStatus,
  AppNotificationType,
} from '@/services/notificationService';

type NotificationContextValue = {
  error: string | null;
  loading: boolean;
  markAsRead: (notificationId: string) => Promise<void>;
  notifications: AppNotification[];
  retry: () => Promise<void>;
  unreadCount: number;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const {
    documents,
    vehicles,
    settings,
    loading: appDataLoading,
  } = useAppData();
  const [readIds, setReadIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setReadIds(await notificationService.loadReadIds());
    } catch {
      setError("Impossible de charger l’état des notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (appDataLoading || loading) return;
    void notificationService
      .syncScheduledReminders(documents, vehicles, settings)
      .catch(() =>
        setError(
          'Impossible de programmer les rappels sur cet appareil. Réessayez.',
        ),
      );
  }, [appDataLoading, documents, loading, settings, vehicles]);

  const notifications = useMemo(
    () => notificationService.build(documents, vehicles, readIds, settings),
    [documents, vehicles, readIds, settings],
  );

  const retry = useCallback(async () => {
    await load();
    try {
      await notificationService.syncScheduledReminders(documents, vehicles, settings);
    } catch {
      setError(
        'Impossible de programmer les rappels sur cet appareil. Réessayez.',
      );
    }
  }, [documents, load, settings, vehicles]);

  const value = useMemo<NotificationContextValue>(
    () => ({
      error,
      loading,
      markAsRead: async (notificationId) => {
        if (readIds.includes(notificationId)) return;
        const nextReadIds = [...readIds, notificationId];
        setError(null);
        try {
          await notificationService.saveReadIds(nextReadIds);
          setReadIds(nextReadIds);
        } catch {
          setError("Impossible d’enregistrer ce changement.");
          throw new Error('notification-storage-write-failed');
        }
      },
      notifications,
      retry,
      unreadCount: notifications.filter(
        (notification) => notification.status === 'unread',
      ).length,
    }),
    [error, loading, notifications, readIds, retry],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used inside NotificationProvider');
  }
  return context;
}
