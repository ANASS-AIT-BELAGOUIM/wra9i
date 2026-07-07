import {
  createDefaultSettings,
  migrateDocuments,
  migrateExpenses,
  migrateMaintenance,
  migrateSettings,
  migrateVehicles,
} from './dataMigration';
import {
  validateDocument,
  validateExpense,
  validateMaintenance,
  validateVehicle,
} from './dataValidation';
import { readJson, writeJsonEntries } from '@/storage/asyncStorage';
import { STORAGE_KEYS } from '@/storage/keys';
import type {
  AppSettings,
  Expense,
  MaintenanceRecord,
  Vehicle,
  VehicleDocument,
} from '@/types/models';
import { getDocumentStatus } from '@/utils/date';

export type VehicleInput = Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>;
export type DocumentInput = Omit<
  VehicleDocument,
  'id' | 'createdAt' | 'updatedAt' | 'status'
>;
export type MaintenanceInput = Omit<
  MaintenanceRecord,
  'id' | 'createdAt' | 'updatedAt'
>;
export type ExpenseInput = Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>;

export type AppDataSnapshot = {
  vehicles: Vehicle[];
  documents: VehicleDocument[];
  maintenance: MaintenanceRecord[];
  expenses: Expense[];
  settings: AppSettings;
};

const emptySnapshot: AppDataSnapshot = {
  vehicles: [],
  documents: [],
  maintenance: [],
  expenses: [],
  settings: createDefaultSettings(),
};

export const appDataService = {
  async load(): Promise<AppDataSnapshot> {
    const [vehicleValues, documentValues, maintenanceValues, expenseValues, settings] =
      await Promise.all([
        readJson<unknown[]>(STORAGE_KEYS.vehicles, []),
        readJson<unknown[]>(STORAGE_KEYS.documents, []),
        readJson<unknown[]>(STORAGE_KEYS.maintenance, []),
        readJson<unknown[]>(STORAGE_KEYS.expenses, []),
        readJson<unknown>(STORAGE_KEYS.settings, null),
      ]);

    const vehicles = migrateVehicles(vehicleValues);
    const vehicleIds = new Set(vehicles.map((vehicle) => vehicle.id));
    return {
      vehicles,
      documents: migrateDocuments(
        documentValues,
        vehicleIds,
        vehicles[0]?.id,
      ),
      maintenance: migrateMaintenance(maintenanceValues, vehicleIds),
      expenses: migrateExpenses(expenseValues, vehicleIds),
      settings: migrateSettings(settings),
    };
  },

  async save(snapshot: AppDataSnapshot): Promise<void> {
    await writeJsonEntries([
      [STORAGE_KEYS.vehicles, snapshot.vehicles],
      [STORAGE_KEYS.documents, snapshot.documents],
      [STORAGE_KEYS.maintenance, snapshot.maintenance],
      [STORAGE_KEYS.expenses, snapshot.expenses],
      [STORAGE_KEYS.settings, snapshot.settings],
    ]);
  },

  createVehicle(input: VehicleInput, existing: Vehicle[]): Vehicle {
    validateVehicle(input, existing);
    const timestamp = now();
    return {
      ...input,
      id: createId(existing.map((item) => item.id)),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  },

  updateVehicle(
    existing: Vehicle,
    updates: Partial<VehicleInput>,
    allVehicles: Vehicle[],
  ): Vehicle {
    const candidate = { ...existing, ...updates };
    validateVehicle(candidate, allVehicles, existing.id);
    return { ...candidate, id: existing.id, updatedAt: now() };
  },

  createDocument(
    input: DocumentInput,
    snapshot: AppDataSnapshot,
  ): VehicleDocument {
    validateDocument(input, vehicleIdSet(snapshot));
    const timestamp = now();
    return {
      ...input,
      id: createId(allIds(snapshot)),
      status: getDocumentStatus(input.expirationDate),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  },

  updateDocument(
    existing: VehicleDocument,
    updates: Partial<DocumentInput>,
    snapshot: AppDataSnapshot,
  ): VehicleDocument {
    const candidate = { ...existing, ...updates };
    validateDocument(candidate, vehicleIdSet(snapshot));
    return {
      ...candidate,
      id: existing.id,
      status: getDocumentStatus(candidate.expirationDate),
      updatedAt: now(),
    };
  },

  createMaintenance(
    input: MaintenanceInput,
    snapshot: AppDataSnapshot,
  ): MaintenanceRecord {
    validateMaintenance(input, vehicleIdSet(snapshot));
    const timestamp = now();
    return {
      ...input,
      id: createId(allIds(snapshot)),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  },

  updateMaintenance(
    existing: MaintenanceRecord,
    updates: Partial<MaintenanceInput>,
    snapshot: AppDataSnapshot,
  ): MaintenanceRecord {
    const candidate = { ...existing, ...updates };
    validateMaintenance(candidate, vehicleIdSet(snapshot));
    return { ...candidate, id: existing.id, updatedAt: now() };
  },

  createExpense(input: ExpenseInput, snapshot: AppDataSnapshot): Expense {
    validateExpense(input, vehicleIdSet(snapshot));
    const timestamp = now();
    return {
      ...input,
      id: createId(allIds(snapshot)),
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  },

  updateExpense(
    existing: Expense,
    updates: Partial<ExpenseInput>,
    snapshot: AppDataSnapshot,
  ): Expense {
    const candidate = { ...existing, ...updates };
    validateExpense(candidate, vehicleIdSet(snapshot));
    return { ...candidate, id: existing.id, updatedAt: now() };
  },

  updateSettings(
    existing: AppSettings,
    updates: Partial<
      Pick<AppSettings, 'notificationsEnabled' | 'notificationPermission' | 'cameraPermission'>
    >,
  ): AppSettings {
    return { ...existing, ...updates, updatedAt: now() };
  },

  emptySnapshot,
};

function vehicleIdSet(snapshot: AppDataSnapshot): Set<string> {
  return new Set(snapshot.vehicles.map((vehicle) => vehicle.id));
}

function allIds(snapshot: AppDataSnapshot): string[] {
  return [
    ...snapshot.vehicles,
    ...snapshot.documents,
    ...snapshot.maintenance,
    ...snapshot.expenses,
  ].map((item) => item.id);
}

function createId(existingIds: Iterable<string>): string {
  const existing = new Set(existingIds);
  let id = '';
  do {
    id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  } while (existing.has(id));
  return id;
}

function now(): string {
  return new Date().toISOString();
}
