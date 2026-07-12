import type {
  Expense,
  MaintenanceRecord,
  Vehicle,
  VehicleDocument,
} from '@/types/models';
import { isValidDateOrder } from '@/utils/date';

export class DataValidationError extends Error {}

export function validateVehicle(
  vehicle: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>,
  existing: Vehicle[],
  currentId?: string,
): void {
  if (!vehicle.brand.trim() || !vehicle.model.trim() || !vehicle.licensePlate.trim()) {
    throw new DataValidationError('Les champs obligatoires du véhicule sont incomplets.');
  }
  if (!isValidLicensePlate(vehicle.licensePlate)) {
    throw new DataValidationError('Le format de l’immatriculation est invalide.');
  }
  if (vehicle.year && (vehicle.year < 1900 || vehicle.year > new Date().getFullYear())) {
    throw new DataValidationError('L’année du véhicule est invalide.');
  }
  if (vehicle.currentMileage !== undefined && vehicle.currentMileage < 0) {
    throw new DataValidationError('Le kilométrage ne peut pas être négatif.');
  }
  if (vehicle.purchasePrice !== undefined && vehicle.purchasePrice < 0) {
    throw new DataValidationError('Le prix d’achat ne peut pas être négatif.');
  }
  const normalizedPlate = normalizePlate(vehicle.licensePlate);
  if (
    existing.some(
      (item) =>
        item.id !== currentId && normalizePlate(item.licensePlate) === normalizedPlate,
    )
  ) {
    throw new DataValidationError('Cette immatriculation est déjà enregistrée.');
  }
}

export function validateDocument(
  document: Omit<
    VehicleDocument,
    'id' | 'createdAt' | 'updatedAt' | 'status'
  >,
  vehicleIds: Set<string>,
): void {
  assertVehicle(document.vehicleId, vehicleIds);
  if (!document.type.trim() || !isDate(document.expirationDate)) {
    throw new DataValidationError('Le type et la date d’expiration sont obligatoires.');
  }
  if (document.notes && document.notes.length > 500) {
    throw new DataValidationError('Les notes sont trop longues.');
  }
}

export function validateMaintenance(
  record: Omit<MaintenanceRecord, 'id' | 'createdAt' | 'updatedAt'>,
  vehicleIds: Set<string>,
): void {
  assertVehicle(record.vehicleId, vehicleIds);
  if (!record.type.trim() || !isDate(record.date)) {
    throw new DataValidationError('Le type et la date de l’entretien sont obligatoires.');
  }
  if (record.mileage !== undefined && record.mileage < 0) {
    throw new DataValidationError('Le kilométrage ne peut pas être négatif.');
  }
  if (record.cost !== undefined && record.cost < 0) {
    throw new DataValidationError('Le coût ne peut pas être négatif.');
  }
  if (
    record.nextMaintenanceDate &&
    !isValidDateOrder(record.date, record.nextMaintenanceDate)
  ) {
    throw new DataValidationError(
      'Le prochain entretien doit être postérieur à l’entretien actuel.',
    );
  }
}

export function validateExpense(
  expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>,
  vehicleIds: Set<string>,
): void {
  assertVehicle(expense.vehicleId, vehicleIds);
  if (!expense.category.trim() || !isDate(expense.date)) {
    throw new DataValidationError('La catégorie et la date sont obligatoires.');
  }
  if (!Number.isFinite(expense.amount) || expense.amount <= 0) {
    throw new DataValidationError('Le montant doit être supérieur à zéro.');
  }
}

export function isValidLicensePlate(value: string): boolean {
  const normalized = value.trim();
  return (
    normalized.length >= 3 &&
    normalized.length <= 25 &&
    /^[a-zA-Z0-9\s\|\-\u0600-\u06FF]+$/.test(normalized)
  );
}

function normalizePlate(value: string): string {
  return value.replace(/[\s-|]/g, '').toLocaleUpperCase('fr');
}

function assertVehicle(vehicleId: string, vehicleIds: Set<string>): void {
  if (!vehicleIds.has(vehicleId)) {
    throw new DataValidationError('Le véhicule associé est introuvable.');
  }
}

function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}
