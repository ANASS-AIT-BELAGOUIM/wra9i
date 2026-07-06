import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getDocumentStatus, useDocuments } from './DocumentContext';

export type AppNotificationType = 'alert' | 'reminder';

export type AppNotification = {
  createdAt: string;
  description: string;
  documentId: string;
  id: string;
  tag: string;
  title: string;
  type: AppNotificationType;
  unread: boolean;
};

type NotificationContextValue = {
  deleteNotification: (notificationId: string) => void;
  markAsRead: (notificationId: string) => void;
  notifications: AppNotification[];
  unreadCount: number;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);
const DISMISSED_STORAGE_KEY = '@wra9i:dismissed-notifications';
const READ_STORAGE_KEY = '@wra9i:read-notifications';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { documents } = useDocuments();
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void Promise.all([
      AsyncStorage.getItem(DISMISSED_STORAGE_KEY),
      AsyncStorage.getItem(READ_STORAGE_KEY),
    ])
      .then(([dismissed, read]) => {
        if (dismissed) setDismissedIds(JSON.parse(dismissed) as string[]);
        if (read) setReadIds(JSON.parse(read) as string[]);
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void AsyncStorage.multiSet([
      [DISMISSED_STORAGE_KEY, JSON.stringify(dismissedIds)],
      [READ_STORAGE_KEY, JSON.stringify(readIds)],
    ]);
  }, [dismissedIds, hydrated, readIds]);

  const notifications = useMemo<AppNotification[]>(
    () =>
      documents
        .flatMap<AppNotification>((document) => {
          const status = getDocumentStatus(document.expiryDate);
          if (status === 'current') return [];

          const id = `document:${document.id}:${status}`;
          if (dismissedIds.includes(id)) return [];

          const expired = status === 'expired';
          return [
            {
              createdAt: document.expiryDate,
              description: expired
                ? `${document.title} (${document.number}) a expiré le ${formatDate(document.expiryDate)}.`
                : `${document.title} (${document.number}) expire bientôt, le ${formatDate(document.expiryDate)}.`,
              documentId: document.id,
              id,
              tag: expired ? 'Alerte' : 'Rappel',
              title: expired
                ? `${document.title} a expiré`
                : `${document.title} arrive à échéance`,
              type: expired ? 'alert' : 'reminder',
              unread: !readIds.includes(id),
            },
          ];
        })
        .sort(
          (left, right) =>
            new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime(),
        ),
    [dismissedIds, documents, readIds],
  );

  const value = useMemo(
    () => ({
      deleteNotification: (notificationId: string) => {
        setDismissedIds((current) =>
          current.includes(notificationId)
            ? current
            : [...current, notificationId],
        );
      },
      markAsRead: (notificationId: string) => {
        setReadIds((current) =>
          current.includes(notificationId) ? current : [...current, notificationId],
        );
      },
      notifications,
      unreadCount: notifications.filter((notification) => notification.unread).length,
    }),
    [notifications],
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

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}
