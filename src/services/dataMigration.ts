import type {
  AppSettings,
  Expense,
  MaintenanceRecord,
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

export function migrateMaintenance(
  values: unknown[],
  vehicleIds: Set<string>,
): MaintenanceRecord[] {
  return dedupe(
    values
      .map(migrateMaintenanceRecord)
      .filter(isDefined)
      .filter((record) => vehicleIds.has(record.vehicleId)),
  );
}

export function migrateExpenses(
  values: unknown[],
  vehicleIds: Set<string>,
): Expense[] {
  return dedupe(
    values
      .map(migrateExpense)
      .filter(isDefined)
      .filter((expense) => vehicleIds.has(expense.vehicleId)),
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
    status: getDocumentStatus(expirationDate),
    notes: asString(value.notes),
    filePath: asString(value.filePath) ?? asString(value.fileUri),
    fileName: asString(value.fileName),
    createdAt: timestamp,
    updatedAt: asString(value.updatedAt) ?? timestamp,
  };
}

function migrateMaintenanceRecord(value: unknown): MaintenanceRecord | undefined {
  if (!isRecord(value)) return undefined;
  const id = asString(value.id);
  const vehicleId = asString(value.vehicleId);
  const type = asString(value.type);
  const date = asString(value.date);
  if (!id || !vehicleId || !type || !date) return undefined;
  const timestamp = asString(value.createdAt) ?? now();
  return {
    id,
    vehicleId,
    type,
    date,
    mileage: asNumber(value.mileage),
    cost: asNumber(value.cost),
    garage: asString(value.garage),
    technician: asString(value.technician),
    nextMaintenanceDate: asString(value.nextMaintenanceDate),
    nextMaintenanceMileage: asNumber(value.nextMaintenanceMileage),
    invoice: asString(value.invoice),
    notes: asString(value.notes),
    createdAt: timestamp,
    updatedAt: asString(value.updatedAt) ?? timestamp,
  };
}

function migrateExpense(value: unknown): Expense | undefined {
  if (!isRecord(value)) return undefined;
  const id = asString(value.id);
  const vehicleId = asString(value.vehicleId);
  const category = asString(value.category);
  const date = asString(value.date);
  const amount = asNumber(value.amount);
  if (!id || !vehicleId || !category || !date || !amount || amount <= 0) {
    return undefined;
  }
  const timestamp = asString(value.createdAt) ?? now();
  return {
    id,
    vehicleId,
    category,
    title: asString(value.title),
    amount,
    paymentMethod: asString(value.paymentMethod),
    date,
    description: asString(value.description),
    notes: asString(value.notes),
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
  return 'personal_car';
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
