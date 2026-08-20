import type {
  PlateFormat,
  Vehicle,
  VehicleDocument,
} from '@/types/models';
import { isValidLicensePlate, parseLicensePlate } from '@/utils/licensePlate';

export { isValidLicensePlate };

export class DataValidationError extends Error {}

export function validateVehicle(
  vehicle: Omit<Vehicle, 'id' | 'createdAt' | 'updatedAt'>,
  existing: Vehicle[],
  currentId?: string,
): void {
  if (!vehicle.brand.trim() || !vehicle.model.trim() || !vehicle.licensePlate.trim()) {
    throw new DataValidationError('Les champs obligatoires du véhicule sont incomplets.');
  }
  const format = vehicle.plateFormat ?? (vehicle.vehicleCategory === 'cyclomoteur' ? 'cyclomoteur' : 'standard');
  if (!isValidLicensePlate(vehicle.licensePlate, format)) {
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

function normalizePlate(value: string, format?: PlateFormat): string {
  const parsed = parseLicensePlate(value, format);
  if (parsed.format === 'cyclomoteur') {
    return `CYCLO_${parsed.province}_${parsed.number}`;
  }
  return `${parsed.number}${parsed.letter}${parsed.province}`;
}

function assertVehicle(vehicleId: string, vehicleIds: Set<string>): void {
  if (!vehicleIds.has(vehicleId)) {
    throw new DataValidationError('Le véhicule associé est introuvable.');
  }
}

function isDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}
