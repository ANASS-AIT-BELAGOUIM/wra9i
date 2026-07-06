import { useAppData } from './AppDataContext';

export type { Vehicle } from '@/types/models';

export function useVehicle() {
  const data = useAppData();
  return {
    addVehicle: data.addVehicle,
    clearError: data.clearError,
    deleteVehicle: data.deleteVehicle,
    error: data.error,
    loading: data.loading,
    retry: data.retry,
    updateVehicle: data.updateVehicle,
    vehicle: data.vehicles[0] ?? null,
    vehicles: data.vehicles,
  };
}
