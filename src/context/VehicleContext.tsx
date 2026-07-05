import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import type { VehicleType } from '@/types';

export type Vehicle = {
  id: string;
  brand: string;
  engineCapacity?: string;
  energy?: string;
  imageUri?: string;
  maxWeight?: string;
  model: string;
  registration: string;
  taxiLicense?: string;
  type: VehicleType;
  year?: string;
};

type VehicleContextValue = {
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  vehicle: Vehicle | null;
  vehicles: Vehicle[];
};

const VehicleContext = createContext<VehicleContextValue | null>(null);

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const value = useMemo(
    () => ({
      addVehicle: (newVehicle: Omit<Vehicle, 'id'>) => {
        setVehicles((currentVehicles) => [
          ...currentVehicles,
          {
            ...newVehicle,
            id: `${Date.now()}`,
          },
        ]);
      },
      vehicle: vehicles[0] ?? null,
      vehicles,
    }),
    [vehicles],
  );

  return <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>;
}

export function useVehicle() {
  const context = useContext(VehicleContext);

  if (!context) {
    throw new Error('useVehicle must be used inside VehicleProvider');
  }

  return context;
}
