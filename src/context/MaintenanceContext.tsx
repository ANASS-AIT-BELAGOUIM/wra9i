import { useAppData } from './AppDataContext';

export type { MaintenanceRecord } from '@/types/models';

export function useMaintenance() {
  const data = useAppData();
  return {
    addMaintenance: data.addMaintenance,
    deleteMaintenance: data.deleteMaintenance,
    error: data.error,
    loading: data.loading,
    maintenance: data.maintenance,
    retry: data.retry,
    updateMaintenance: data.updateMaintenance,
  };
}
