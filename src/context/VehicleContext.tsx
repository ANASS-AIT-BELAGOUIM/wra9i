import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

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
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => string;
  deleteVehicle: (vehicleId: string) => void;
  updateVehicle: (vehicleId: string, vehicle: Omit<Vehicle, 'id'>) => void;
  vehicle: Vehicle | null;
  vehicles: Vehicle[];
};

const VehicleContext = createContext<VehicleContextValue | null>(null);
const VEHICLES_STORAGE_KEY = '@wra9i:vehicles';

export function VehicleProvider({ children }: { children: ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void AsyncStorage.getItem(VEHICLES_STORAGE_KEY)
      .then((storedVehicles) => {
        if (storedVehicles) {
          setVehicles(JSON.parse(storedVehicles) as Vehicle[]);
        }
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      void AsyncStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(vehicles));
    }
  }, [hydrated, vehicles]);

  const value = useMemo(
    () => ({
      addVehicle: (newVehicle: Omit<Vehicle, 'id'>) => {
        const vehicleId = `${Date.now()}`;
        setVehicles((currentVehicles) => [
          ...currentVehicles,
          {
            ...newVehicle,
            id: vehicleId,
          },
        ]);
        return vehicleId;
      },
      deleteVehicle: (vehicleId: string) => {
        setVehicles((currentVehicles) =>
          currentVehicles.filter((vehicle) => vehicle.id !== vehicleId),
        );
      },
      updateVehicle: (vehicleId: string, updatedVehicle: Omit<Vehicle, 'id'>) => {
        setVehicles((currentVehicles) =>
          currentVehicles.map((vehicle) =>
            vehicle.id === vehicleId
              ? { ...updatedVehicle, id: vehicleId }
              : vehicle,
          ),
        );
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
