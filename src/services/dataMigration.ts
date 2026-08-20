import type {
  AppSettings,
  Vehicle,
  VehicleDocument,
  VehicleType,
} from '@/types/models';
import { getDocumentStatus } from '@/utils/date';

export function migrateVehicles(values: unknown[]): Vehicle[] {
  return dedupe(values.map(migrateVehicle).filter(isDefined));
}

export function migrateDocuments(
  values: unknown[],
  vehicleIds: Set<string>,
  fallbackVehicleId?: string,
): VehicleDocument[] {
  return dedupe(
    values
      .map((value) => migrateDocument(value, fallbackVehicleId))
      .filter(isDefined)
      .filter((document) => vehicleIds.has(document.vehicleId)),
  );
}

export function migrateSettings(value: unknown): AppSettings {
  const timestamp = now();
  if (!isRecord(value)) return defaultSettings(timestamp);
  return {
    language: 'fr',
    theme: 'light',
    notificationsEnabled: value.notificationsEnabled === true,
    notificationPermission: asPermission(value.notificationPermission),
    cameraPermission: asPermission(value.cameraPermission),
    expiringSoonDays: asNumber(value.expiringSoonDays) ?? 30,
    notifyUpToDate: value.notifyUpToDate === true,
    appVersion: asString(value.appVersion) ?? '1.0.0',
    createdAt: asString(value.createdAt) ?? timestamp,
    updatedAt: asString(value.updatedAt) ?? timestamp,
  };
}

export function createDefaultSettings(): AppSettings {
  return defaultSettings(now());
}

function migrateVehicle(value: unknown): Vehicle | undefined {
  if (!isRecord(value)) return undefined;
  const id = asString(value.id);
  const brand = asString(value.brand);
  const model = asString(value.model);
  const licensePlate = asString(value.licensePlate) ?? asString(value.registration);
  if (!id || !brand || !model || !licensePlate) return undefined;
  const timestamp = asString(value.createdAt) ?? now();
  const year = asNumber(value.year);
  return {
    id,
    type: asVehicleType(value.type),
    vehicleCategory: asVehicleCategory(value.vehicleCategory),
    plateFormat: asPlateFormat(value.plateFormat),
    plateNumber: asString(value.plateNumber),
    plateLetter: asString(value.plateLetter),
    plateRegion: asString(value.plateRegion),
    brand,
    model,
    licensePlate,
    year: Number.isFinite(year) ? year : undefined,
    color: asString(value.color),
    fuelType: asString(value.fuelType) ?? asString(value.energy),
    transmission: asString(value.transmission),
    vin: asString(value.vin),
    purchaseDate: asString(value.purchaseDate),
    purchasePrice: asNumber(value.purchasePrice),
    currentMileage: asNumber(value.currentMileage),
    photo: asString(value.photo) ?? asString(value.imageUri),
    notes: asString(value.notes),
    createdAt: timestamp,
    updatedAt: asString(value.updatedAt) ?? timestamp,
  };
}

function migrateDocument(
  value: unknown,
  fallbackVehicleId?: string,
): VehicleDocument | undefined {
  if (!isRecord(value)) return undefined;
  const id = asString(value.id);
  const vehicleId = asString(value.vehicleId) ?? fallbackVehicleId;
  const type = asString(value.type) ?? asString(value.title);
  const expirationDate =
    asString(value.expirationDate) ?? asString(value.expiryDate);
  if (!id || !vehicleId || !type || !expirationDate) return undefined;
  const timestamp = asString(value.createdAt) ?? asString(value.addedAt) ?? now();
  return {
    id,
    vehicleId,
    type,
    number: asString(value.number),
    issuer: asString(value.issuer),
    expirationDate,
    status:
      value.status === 'upToDate' ||
      value.status === 'expiringSoon' ||
      value.status === 'expired'
        ? value.status
        : getDocumentStatus(expirationDate, type),
    notes: asString(value.notes),
    filePath: asString(value.filePath) ?? asString(value.fileUri),
    fileName: asString(value.fileName),
    createdAt: timestamp,
    updatedAt: asString(value.updatedAt) ?? timestamp,
  };
}

function defaultSettings(timestamp: string): AppSettings {
  return {
    language: 'fr',
    theme: 'light',
    notificationsEnabled: false,
    notificationPermission: 'unknown',
    cameraPermission: 'unknown',
    expiringSoonDays: 30,
    notifyUpToDate: false,
    appVersion: '1.0.0',
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

function asPermission(value: unknown): AppSettings['notificationPermission'] {
  return value === 'granted' || value === 'denied' || value === 'blocked'
    ? value
    : 'unknown';
}

function asVehicleType(value: unknown): VehicleType {
  if (value === 'taxi' || value === 'Taxi') return 'taxi';
  if (value === 'truck' || value === 'Camion') return 'truck';
  if (value === 'motorcycle' || value === 'moto' || value === 'Moto' || value === 'tricycle') return 'motorcycle';
  return 'personal_car';
}

function asVehicleCategory(value: unknown): Vehicle['vehicleCategory'] {
  if (value === 'cyclomoteur' || value === 'Cyclomoteur') return 'cyclomoteur';
  if (value === 'motocycle' || value === 'Motocycle') return 'motocycle';
  return undefined;
}

function asPlateFormat(value: unknown): Vehicle['plateFormat'] {
  if (value === 'cyclomoteur') return 'cyclomoteur';
  if (value === 'motocycle') return 'motocycle';
  if (value === 'standard') return 'standard';
  return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  const result =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim()
        ? Number(value)
        : undefined;
  return result !== undefined && Number.isFinite(result) ? result : undefined;
}

function dedupe<T extends { id: string }>(values: T[]): T[] {
  const seen = new Set<string>();
  return values.filter((value) => {
    if (seen.has(value.id)) return false;
    seen.add(value.id);
    return true;
  });
}

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

function now(): string {
  return new Date().toISOString();
}
