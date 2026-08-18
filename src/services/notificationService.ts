import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';

import { readJson, writeJson } from '@/storage/asyncStorage';
import { STORAGE_KEYS } from '@/storage/keys';
import type {
  AppNotification,
  AppSettings,
  NotificationPriority,
  NotificationStatus,
  NotificationType,
  VehicleDocument,
} from '@/types/models';
import { daysUntil, formatDate, getDocumentStatus } from '@/utils/date';
import { doesDocumentTypeRequireExpiration } from '@/utils/documentData';

export type {
  AppNotification,
  NotificationPriority as AppNotificationPriority,
  NotificationStatus as AppNotificationStatus,
  NotificationType as AppNotificationType,
} from '@/types/models';

const REMINDER_DAYS: number[] = [30, 15, 7, 3, 1, 0];
const CHANNEL_ID = 'wra9i-reminders';

export const notificationService = {
  build(
    documents: VehicleDocument[],
    readIds: string[],
    settings?: AppSettings,
  ): AppNotification[] {
    const expiringThreshold = settings?.expiringSoonDays ?? 30;
    const notifyUpToDate = settings?.notifyUpToDate ?? false;

    const documentNotifications = documents.flatMap<AppNotification>((document) => {
      if (!doesDocumentTypeRequireExpiration(document.type)) return [];
      const days = daysUntil(document.expirationDate);
      let status = getDocumentStatus(document.expirationDate, document.type);

      // Re-evaluate expiringSoon based on custom user threshold
      if (days > 0 && days <= expiringThreshold) {
        status = 'expiringSoon';
      }

      if (status === 'upToDate') return [];

      const id = `document:${document.id}:${status}`;
      const expired = status === 'expired';

      return [
        {
          id,
          vehicleId: document.vehicleId,
          relatedItemId: document.id,
          type: 'document',
          title: expired
            ? `${document.type} expiré`
            : `${document.type} arrive à échéance`,
          message: expired
            ? `Ce document a expiré le ${formatDate(document.expirationDate)}.`
            : `Ce document expire dans ${days} jour${days > 1 ? 's' : ''}.`,
          priority: expired ? 'critical' : 'high',
          status: readIds.includes(id) ? 'read' : 'unread',
          scheduledDate: document.expirationDate,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
        },
      ];
    });

    return documentNotifications.sort(
      (left, right) =>
        new Date(left.scheduledDate).getTime() -
        new Date(right.scheduledDate).getTime(),
    );
  },

  async loadReadIds(): Promise<string[]> {
    return readJson<string[]>(STORAGE_KEYS.readNotifications, []);
  },

  async saveReadIds(readIds: string[]): Promise<void> {
    await writeJson(STORAGE_KEYS.readNotifications, readIds);
  },

  async syncScheduledReminders(
    documents: VehicleDocument[],
    settings?: AppSettings,
  ): Promise<void> {
    if (Platform.OS === 'web') return;

    const previousIds = await readJson<string[]>(
      STORAGE_KEYS.scheduledNotifications,
      [],
    );
    await Promise.allSettled(
      previousIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
    );

    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) {
      await writeJson(STORAGE_KEYS.scheduledNotifications, []);
      return;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Rappels Wra9i',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 400, 200, 400],
        enableVibrate: true,
        enableLights: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        bypassDnd: false,
        showBadge: true,
      });
    }

    const scheduledIds: string[] = [];
    for (const document of documents) {
      scheduledIds.push(...(await scheduleDocument(document, settings)));
    }
    await writeJson(STORAGE_KEYS.scheduledNotifications, scheduledIds);
  },
};

async function scheduleDocument(
  document: VehicleDocument,
  settings?: AppSettings,
): Promise<string[]> {
  if (!doesDocumentTypeRequireExpiration(document.type)) return [];

  const userThreshold = settings?.expiringSoonDays ?? 30;
  const REMINDER_HOURS = [0, 12]; // 00:00 et 12:00

  const ids: string[] = [];
  for (let daysBefore = userThreshold; daysBefore >= 0; daysBefore--) {
    for (const hour of REMINDER_HOURS) {
      const trigger = buildDateTrigger(document.expirationDate, daysBefore, hour);
      if (!trigger) continue;

      const body =
        daysBefore === 0
          ? `⚠️ ${document.type} expire aujourd'hui !`
          : `${document.type} expire dans ${daysBefore} jour${daysBefore > 1 ? 's' : ''}.`;

      ids.push(
        await Notifications.scheduleNotificationAsync({
          content: {
            title: daysBefore <= 3 ? '🚨 Échéance urgente' : '📋 Rappel Wra9i',
            body,
            data: {
              kind: 'document',
              relatedItemId: document.id,
              vehicleId: document.vehicleId,
            },
            sound: true,
            vibrate: [0, 400, 200, 400],
            priority: Notifications.AndroidNotificationPriority.MAX,
            sticky: false,
          },
          trigger,
        }),
      );
    }
  }
  return ids;
}

function buildDateTrigger(
  value: string,
  daysBefore: number,
  hour: number,
): Notifications.DateTriggerInput | null {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() - daysBefore);
  date.setHours(hour, 0, 0, 0);
  if (date.getTime() <= Date.now()) return null;
  return {
    type: SchedulableTriggerInputTypes.DATE,
    date,
    channelId: CHANNEL_ID,
  };
}

