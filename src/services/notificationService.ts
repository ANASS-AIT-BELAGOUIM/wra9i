import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';

import { readJson, writeJson } from '@/storage/asyncStorage';
import { STORAGE_KEYS } from '@/storage/keys';
import type {
  AppNotification,
  MaintenanceRecord,
  NotificationPriority,
  NotificationStatus,
  NotificationType,
  VehicleDocument,
} from '@/types/models';
import { daysUntil, formatDate, getDocumentStatus } from '@/utils/date';

export type {
  AppNotification,
  NotificationPriority as AppNotificationPriority,
  NotificationStatus as AppNotificationStatus,
  NotificationType as AppNotificationType,
} from '@/types/models';

const REMINDER_DAYS = [30, 15, 7, 3, 1, 0] as const;
const CHANNEL_ID = 'wra9i-reminders';

export const notificationService = {
  build(
    documents: VehicleDocument[],
    maintenance: MaintenanceRecord[],
    readIds: string[],
  ): AppNotification[] {
    const documentNotifications = documents.flatMap<AppNotification>((document) => {
      const status = getDocumentStatus(document.expirationDate);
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
            : `Ce document expire dans ${daysUntil(document.expirationDate)} jours.`,
          priority: expired ? 'critical' : 'high',
          status: readIds.includes(id) ? 'read' : 'unread',
          scheduledDate: document.expirationDate,
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
        },
      ];
    });

    const maintenanceNotifications = maintenance.flatMap<AppNotification>((record) => {
      if (!record.nextMaintenanceDate) return [];
      const remaining = daysUntil(record.nextMaintenanceDate);
      if (remaining > 30) return [];
      const id = `maintenance:${record.id}:${remaining < 0 ? 'overdue' : 'upcoming'}`;
      return [
        {
          id,
          vehicleId: record.vehicleId,
          relatedItemId: record.id,
          type: 'maintenance',
          title: remaining < 0 ? 'Entretien en retard' : 'Entretien à venir',
          message:
            remaining < 0
              ? `${record.type} était prévu le ${formatDate(record.nextMaintenanceDate)}.`
              : `${record.type} est prévu dans ${remaining} jours.`,
          priority: remaining < 0 ? 'critical' : 'normal',
          status: readIds.includes(id) ? 'read' : 'unread',
          scheduledDate: record.nextMaintenanceDate,
          createdAt: record.createdAt,
          updatedAt: record.updatedAt,
        },
      ];
    });

    return [...documentNotifications, ...maintenanceNotifications].sort(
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
    maintenance: MaintenanceRecord[],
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
        importance: Notifications.AndroidImportance.HIGH,
        name: 'Rappels Wra9i',
      });
    }

    const scheduledIds: string[] = [];
    for (const document of documents) {
      scheduledIds.push(...(await scheduleDocument(document)));
    }
    for (const record of maintenance) {
      scheduledIds.push(...(await scheduleMaintenance(record)));
    }
    await writeJson(STORAGE_KEYS.scheduledNotifications, scheduledIds);
  },
};

async function scheduleDocument(document: VehicleDocument): Promise<string[]> {
  const ids: string[] = [];
  for (const daysBefore of REMINDER_DAYS) {
    const trigger = buildDateTrigger(document.expirationDate, daysBefore);
    if (!trigger) continue;
    ids.push(
      await Notifications.scheduleNotificationAsync({
        content: {
          body:
            daysBefore === 0
              ? `${document.type} arrive à échéance aujourd’hui.`
              : `${document.type} arrive à échéance dans ${daysBefore} jours.`,
          data: {
            kind: 'document',
            relatedItemId: document.id,
            vehicleId: document.vehicleId,
          },
          title: 'Échéance de document',
        },
        trigger,
      }),
    );
  }
  return ids;
}

async function scheduleMaintenance(record: MaintenanceRecord): Promise<string[]> {
  if (!record.nextMaintenanceDate) return [];
  const ids: string[] = [];
  for (const daysBefore of REMINDER_DAYS) {
    const trigger = buildDateTrigger(record.nextMaintenanceDate, daysBefore);
    if (!trigger) continue;
    ids.push(
      await Notifications.scheduleNotificationAsync({
        content: {
          body:
            daysBefore === 0
              ? `${record.type} est prévu aujourd'hui.`
              : `${record.type} est prévu dans ${daysBefore} jours.`,
          data: {
            kind: 'maintenance',
            relatedItemId: record.id,
            vehicleId: record.vehicleId,
          },
          title: 'Entretien à venir',
        },
        trigger,
      }),
    );
  }
  return ids;
}

function buildDateTrigger(
  value: string,
  daysBefore: number,
): Notifications.DateTriggerInput | null {
  const date = new Date(`${value}T09:00:00`);
  date.setDate(date.getDate() - daysBefore);
  if (date.getTime() <= Date.now()) return null;
  return {
    type: SchedulableTriggerInputTypes.DATE,
    date,
    channelId: CHANNEL_ID,
  };
}
