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

export function getVehicleImage(type?: VehicleType) {
  switch (type) {
    case 'taxi':
      return require('@/assets/images/vehicle-type-taxi-3d-v1.png');
    case 'truck':
      return require('@/assets/images/vehicle-type-truck-3d-v1.png');
    case 'motorcycle':
      return require('@/assets/images/vehicle-type-moto-3d-v1.png');
    case 'personal_car':
    default:
      return require('@/assets/images/vehicle-type-car-3d-v1.png');
  }
}
