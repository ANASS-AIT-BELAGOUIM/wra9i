import type { VehicleType } from '@/types/models';

export const vehicleTypeLabels: Record<VehicleType, string> = {
  personal_car: 'Voiture',
  taxi: 'Taxi',
  truck: 'Camion',
  motorcycle: 'Moto',
};

export function vehicleName(brand: string, model: string): string {
  return `${brand} ${model}`.trim();
}
