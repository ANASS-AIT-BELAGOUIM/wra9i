import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
import { Platform } from 'react-native';

import { readJson, writeJson } from '@/storage/asyncStorage';
import { STORAGE_KEYS } from '@/storage/keys';
import type {
  AppNotification,
  AppSettings,
  Vehicle,
  VehicleDocument,
} from '@/types/models';
import { daysUntil, formatDate, getDocumentStatus } from '@/utils/date';
import { doesDocumentTypeRequireExpiration } from '@/utils/documentData';
import { vehicleName } from '@/utils/vehicle';

export type {
  AppNotification,
  NotificationPriority as AppNotificationPriority,
  NotificationStatus as AppNotificationStatus,
  NotificationType as AppNotificationType,
} from '@/types/models';

/**
 * Exact reminder milestones required by Wra9i:
 * - 30 days before expiration
 * - 15 days before expiration
 * - Daily from 7 days down to 0 days (7, 6, 5, 4, 3, 2, 1, 0)
 */
export const REMINDER_MILESTONES = [30, 15, 7, 6, 5, 4, 3, 2, 1, 0] as const;

/**
 * Check times during each active reminder day: 09:00 AM (slot 1) and 07:00 PM (slot 2) in local device time.
 */
export const NOTIFICATION_CHECK_HOURS = {
  morning: 9,
  evening: 19,
} as const;

export const CHANNEL_ID = 'wra9i-reminders';

type MilestoneItem = {
  document: VehicleDocument;
  vehicleNameStr: string;
  daysRemaining: number;
};

export const notificationService = {
  /**
   * Builds the in-app notification list displayed in the Notifications screen and Dashboard.
   */
  build(
    documents: VehicleDocument[],
    vehicles: Vehicle[] = [],
    readIds: string[] = [],
    settings?: AppSettings,
  ): AppNotification[] {
    const expiringThreshold = settings?.expiringSoonDays ?? 30;
    const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));

    const documentNotifications = documents.flatMap<AppNotification>((document) => {
      if (!doesDocumentTypeRequireExpiration(document.type)) return [];
      const days = daysUntil(document.expirationDate);
      const status = getDocumentStatus(
        document.expirationDate,
        document.type,
        expiringThreshold,
      );

      if (status === 'upToDate') return [];

      const vehicle = vehicleMap.get(document.vehicleId);
      const vehicleLabel = getVehicleDisplayName(vehicle);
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
            ? `Le document ${document.type}${vehicleLabel ? ` de ${vehicleLabel}` : ''} a expiré le ${formatDate(document.expirationDate)}.`
            : days === 0
              ? `Le document ${document.type}${vehicleLabel ? ` de ${vehicleLabel}` : ''} expire aujourd'hui.`
              : `Le document ${document.type}${vehicleLabel ? ` de ${vehicleLabel}` : ''} expire dans ${days} jour${days > 1 ? 's' : ''}.`,
          priority: expired ? 'critical' : days <= 7 ? 'high' : 'normal',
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

  /**
   * Resets and reschedules all expiration notifications locally.
   * Cancels any previously scheduled notifications, then groups new reminders
   * by slot (09:00 and 19:00 on milestone days) with maximum 1 combined notification per slot.
   */
  async syncScheduledReminders(
    documents: VehicleDocument[],
    vehicles: Vehicle[] = [],
    settings?: AppSettings,
  ): Promise<void> {
    if (Platform.OS === 'web') return;

    // 1. Cancel previous notifications
    const previousIds = await readJson<string[]>(
      STORAGE_KEYS.scheduledNotifications,
      [],
    );
    await Promise.allSettled(
      previousIds.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
    );

    // 2. Check permission
    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) {
      await writeJson(STORAGE_KEYS.scheduledNotifications, []);
      return;
    }

    // 3. Configure Android notification channel with maximum priority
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

    // 4. Resolve slots and schedule
    const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
    const scheduledIds = await scheduleAllMilestones(documents, vehicleMap);
    await writeJson(STORAGE_KEYS.scheduledNotifications, scheduledIds);
  },

  /**
   * [TEST] Schedules a single push notification 60 seconds from now
   * for a document that is in the "expiring soon" zone.
   * This is a test-only feature to verify notification delivery.
   */
  async scheduleImmediateTestReminder(
    document: VehicleDocument,
    vehicle?: Vehicle,
  ): Promise<void> {
    if (Platform.OS === 'web') return;

    const permission = await Notifications.getPermissionsAsync();
    if (!permission.granted) return;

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

    const days = daysUntil(document.expirationDate);
    const vehicleLabel = getVehicleDisplayName(vehicle);
    const vehiclePart = vehicleLabel ? ` ${vehicleLabel}` : '';

    let title = '⚠️ Wra9i';
    let body = '';

    if (days <= 0) {
      title = '🔴 Document expiré - Wra9i';
      body = `Votre ${document.type}${vehiclePart} est expiré depuis ${Math.abs(days)} jour${Math.abs(days) > 1 ? 's' : ''}. Pensez à le renouveler !`;
    } else if (days === 0) {
      title = '🔴 Wra9i';
      body = `Votre ${document.type}${vehiclePart} expire aujourd'hui !`;
    } else {
      body = `Votre ${document.type}${vehiclePart} expire dans ${days} jour${days > 1 ? 's' : ''}. Pensez à le renouveler.`;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        vibrate: [0, 400, 200, 400],
        priority: Notifications.AndroidNotificationPriority.MAX,
        sticky: false,
        data: {
          kind: 'document_test',
          relatedItemId: document.id,
          vehicleId: document.vehicleId,
          daysRemaining: days,
        },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 60,
        channelId: CHANNEL_ID,
      },
    });
  },
};

/**
 * Builds a friendly vehicle label, e.g. "Toyota Yaris" or "Dacia Logan"
 */
export function getVehicleDisplayName(vehicle?: Vehicle): string {
  if (!vehicle) return '';
  const name = vehicleName(vehicle.brand || '', vehicle.model || '');
  if (name) return name;
  if (vehicle.licensePlate) return vehicle.licensePlate;
  return '';
}

/**
 * Parses a YYYY-MM-DD date string into local year, month (0-indexed), and day.
 */
function parseDateParts(dateStr: string): { year: number; month: number; day: number } | null {
  if (!dateStr || dateStr === 'N/A') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const [year, month, day] = parts;
  return { year, month: month - 1, day };
}

/**
 * Core scheduler:
 * - Collects all milestone items for each document: 30j, 15j, and daily from 7j to 0j.
 * - Schedules both 09:00 AM and 19:00 PM for each active milestone day.
 * - Combines multiple items on the same slot into ONE grouped notification.
 */
async function scheduleAllMilestones(
  documents: VehicleDocument[],
  vehicleMap: Map<string, Vehicle>,
): Promise<string[]> {
  const now = new Date();
  const nowTime = now.getTime();

  // Map: SlotTimestamp -> Array of MilestoneItem
  const slotMap = new Map<number, MilestoneItem[]>();

  for (const document of documents) {
    if (!doesDocumentTypeRequireExpiration(document.type)) continue;
    const dateParts = parseDateParts(document.expirationDate);
    if (!dateParts) continue;

    const vehicle = vehicleMap.get(document.vehicleId);
    const vehicleLabel = getVehicleDisplayName(vehicle);
    const currentDays = daysUntil(document.expirationDate);

    if (currentDays <= 0) {
      // Document is currently expired: schedule on the earliest upcoming slot (today 19:00 or tomorrow 09:00)
      const today19 = new Date(now.getFullYear(), now.getMonth(), now.getDate(), NOTIFICATION_CHECK_HOURS.evening, 0, 0, 0);
      const tomorrow9 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, NOTIFICATION_CHECK_HOURS.morning, 0, 0, 0);
      const targetSlotTime = today19.getTime() > nowTime ? today19.getTime() : tomorrow9.getTime();

      const item: MilestoneItem = {
        document,
        vehicleNameStr: vehicleLabel,
        daysRemaining: currentDays,
      };

      const existing = slotMap.get(targetSlotTime) ?? [];
      existing.push(item);
      slotMap.set(targetSlotTime, existing);
    } else {
      for (const milestone of REMINDER_MILESTONES) {
        // Calculate local milestone date (expirationDate - milestone days)
        const milestoneDate = new Date(
          dateParts.year,
          dateParts.month,
          dateParts.day - milestone,
        );

        // Slot 1: 09:00 AM on milestone date
        const morningSlot = new Date(
          milestoneDate.getFullYear(),
          milestoneDate.getMonth(),
          milestoneDate.getDate(),
          NOTIFICATION_CHECK_HOURS.morning,
          0,
          0,
          0,
        );

        // Slot 2: 07:00 PM on milestone date
        const eveningSlot = new Date(
          milestoneDate.getFullYear(),
          milestoneDate.getMonth(),
          milestoneDate.getDate(),
          NOTIFICATION_CHECK_HOURS.evening,
          0,
          0,
          0,
        );

        const item: MilestoneItem = {
          document,
          vehicleNameStr: vehicleLabel,
          daysRemaining: milestone,
        };

        // Schedule morning slot if still in future
        if (morningSlot.getTime() > nowTime) {
          const mTime = morningSlot.getTime();
          const existing = slotMap.get(mTime) ?? [];
          existing.push(item);
          slotMap.set(mTime, existing);
        }

        // Schedule evening slot if still in future
        if (eveningSlot.getTime() > nowTime) {
          const eTime = eveningSlot.getTime();
          const existing = slotMap.get(eTime) ?? [];
          existing.push(item);
          slotMap.set(eTime, existing);
        }
      }
    }
  }

  // Schedule exactly one notification per slot
  const scheduledIds: string[] = [];

  for (const [slotTimestamp, items] of slotMap.entries()) {
    if (items.length === 0) continue;

    const triggerDate = new Date(slotTimestamp);
    const notificationPayload = formatNotificationPayload(items);

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: notificationPayload.title,
        body: notificationPayload.body,
        data: notificationPayload.data,
        sound: true,
        vibrate: [0, 400, 200, 400],
        priority: notificationPayload.priority,
        sticky: false,
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: CHANNEL_ID,
      },
    });

    scheduledIds.push(id);
  }

  return scheduledIds;
}

/**
 * Formats notification content:
 * - Single document: "Votre {type} {vehicle} expire dans {X} jours."
 * - Multiple documents: Combined list sorted with most urgent first.
 */
export function formatNotificationPayload(items: MilestoneItem[]): {
  title: string;
  body: string;
  priority: Notifications.AndroidNotificationPriority;
  data: Record<string, unknown>;
} {
  // Sort most urgent first (smallest days remaining first)
  const sorted = [...items].sort((a, b) => a.daysRemaining - b.daysRemaining);

  const hasExpired = sorted.some((i) => i.daysRemaining < 0);
  const hasExpirationToday = sorted.some((i) => i.daysRemaining === 0);
  const hasUrgent = sorted.some((i) => i.daysRemaining <= 7);

  const priority = hasExpired || hasExpirationToday || hasUrgent
    ? Notifications.AndroidNotificationPriority.MAX
    : Notifications.AndroidNotificationPriority.HIGH;

  if (sorted.length === 1) {
    const single = sorted[0];
    const docType = single.document.type;
    const vehiclePart = single.vehicleNameStr ? ` ${single.vehicleNameStr}` : '';
    const days = single.daysRemaining;

    let title = '🔔 Wra9i';
    let body = '';

    if (days < 0) {
      title = '🔴 Document expiré - Wra9i';
      body = `Votre ${docType}${vehiclePart} est expiré depuis ${Math.abs(days)} jour${Math.abs(days) > 1 ? 's' : ''}. Pensez à le renouveler !`;
    } else if (days === 0) {
      title = '🔴 Wra9i';
      body = `Votre ${docType}${vehiclePart} expire aujourd'hui.`;
    } else if (days <= 7) {
      title = '⚠️ Wra9i';
      body = `Votre ${docType}${vehiclePart} expire dans ${days} jour${days > 1 ? 's' : ''}.`;
    } else {
      title = '🔔 Wra9i';
      body = `Votre ${docType}${vehiclePart} expire dans ${days} jours.`;
    }

    return {
      title,
      body,
      priority,
      data: {
        kind: 'document',
        relatedItemId: single.document.id,
        vehicleId: single.document.vehicleId,
        daysRemaining: days,
      },
    };
  }

  // Multiple documents combined into ONE notification
  const title = hasExpirationToday
    ? '🔴 Wra9i'
    : hasUrgent
      ? '⚠️ Wra9i'
      : '🔔 Wra9i';

  const lines = sorted.map((item) => {
    const docType = item.document.type;
    const vehiclePart = item.vehicleNameStr ? ` ${item.vehicleNameStr}` : '';
    const timeLabel =
      item.daysRemaining === 0
        ? "aujourd'hui"
        : `dans ${item.daysRemaining} jour${item.daysRemaining > 1 ? 's' : ''}`;
    return `• ${docType}${vehiclePart} : ${timeLabel}`;
  });

  const body = `Vous avez ${sorted.length} documents arrivant bientôt à expiration :\n\n${lines.join('\n')}`;

  return {
    title,
    body,
    priority,
    data: {
      kind: 'documents_summary',
      documentIds: sorted.map((i) => i.document.id),
      count: sorted.length,
    },
  };
}
