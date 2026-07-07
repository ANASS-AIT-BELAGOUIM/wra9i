import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  appDataService,
  type AppDataSnapshot,
  type DocumentInput,
  type ExpenseInput,
  type MaintenanceInput,
  type VehicleInput,
} from '@/services/appDataService';
import type { AppSettings } from '@/types/models';

type AppDataContextValue = AppDataSnapshot & {
  error: string | null;
  loading: boolean;
  retry: () => Promise<void>;
  clearError: () => void;
  addVehicle: (input: VehicleInput) => Promise<string>;
  updateVehicle: (id: string, updates: Partial<VehicleInput>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  addDocument: (input: DocumentInput) => Promise<string>;
  updateDocument: (id: string, updates: Partial<DocumentInput>) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;
  addMaintenance: (input: MaintenanceInput) => Promise<string>;
  updateMaintenance: (
    id: string,
    updates: Partial<MaintenanceInput>,
  ) => Promise<void>;
  deleteMaintenance: (id: string) => Promise<void>;
  addExpense: (input: ExpenseInput) => Promise<string>;
  updateExpense: (id: string, updates: Partial<ExpenseInput>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  updateSettings: (
    updates: Partial<
      Pick<AppSettings, 'notificationsEnabled' | 'notificationPermission' | 'cameraPermission'>
    >,
  ) => Promise<void>;
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppDataSnapshot>(
    appDataService.emptySnapshot,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const dataRef = useRef(data);

  const replaceData = useCallback((next: AppDataSnapshot) => {
    dataRef.current = next;
    setData(next);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      replaceData(await appDataService.load());
    } catch {
      setError(
        'Impossible de charger vos données. Vérifiez le stockage puis réessayez.',
      );
    } finally {
      setLoading(false);
    }
  }, [replaceData]);

  useEffect(() => {
    void load();
  }, [load]);

  const commit = useCallback(
    async (update: (current: AppDataSnapshot) => AppDataSnapshot) => {
      const previous = dataRef.current;
      const next = update(previous);
      replaceData(next);
      setError(null);
      try {
        await appDataService.save(next);
      } catch {
        replaceData(previous);
        setError(
          "Impossible d'enregistrer vos changements. Vos données précédentes sont conservées.",
        );
        throw new Error('storage-write-failed');
      }
    },
    [replaceData],
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      ...data,
      loading,
      error,
      retry: load,
      clearError: () => setError(null),
      addVehicle: async (input) => {
        let vehicleId = '';
        await commit((current) => {
          const vehicle = appDataService.createVehicle(input, current.vehicles);
          vehicleId = vehicle.id;
          return { ...current, vehicles: [...current.vehicles, vehicle] };
        });
        return vehicleId;
      },
      updateVehicle: async (id, updates) => {
        await commit((current) => ({
          ...current,
          vehicles: current.vehicles.map((vehicle) =>
            vehicle.id === id
              ? appDataService.updateVehicle(
                  vehicle,
                  updates,
                  current.vehicles,
                )
              : vehicle,
          ),
        }));
      },
      deleteVehicle: async (id) => {
        await commit((current) => ({
          vehicles: current.vehicles.filter((vehicle) => vehicle.id !== id),
          documents: current.documents.filter(
            (document) => document.vehicleId !== id,
          ),
          maintenance: current.maintenance.filter(
            (record) => record.vehicleId !== id,
          ),
          expenses: current.expenses.filter(
            (expense) => expense.vehicleId !== id,
          ),
          settings: current.settings,
        }));
      },
      addDocument: async (input) => {
        let documentId = '';
        await commit((current) => {
          const document = appDataService.createDocument(input, current);
          documentId = document.id;
          return { ...current, documents: [...current.documents, document] };
        });
        return documentId;
      },
      updateDocument: async (id, updates) => {
        await commit((current) => ({
          ...current,
          documents: current.documents.map((document) =>
            document.id === id
              ? appDataService.updateDocument(document, updates, current)
              : document,
          ),
        }));
      },
      deleteDocument: async (id) => {
        await commit((current) => ({
          ...current,
          documents: current.documents.filter((document) => document.id !== id),
        }));
      },
      addMaintenance: async (input) => {
        let maintenanceId = '';
        await commit((current) => {
          const record = appDataService.createMaintenance(input, current);
          maintenanceId = record.id;
          return { ...current, maintenance: [...current.maintenance, record] };
        });
        return maintenanceId;
      },
      updateMaintenance: async (id, updates) => {
        await commit((current) => ({
          ...current,
          maintenance: current.maintenance.map((record) =>
            record.id === id
              ? appDataService.updateMaintenance(record, updates, current)
              : record,
          ),
        }));
      },
      deleteMaintenance: async (id) => {
        await commit((current) => ({
          ...current,
          maintenance: current.maintenance.filter((record) => record.id !== id),
        }));
      },
      addExpense: async (input) => {
        let expenseId = '';
        await commit((current) => {
          const expense = appDataService.createExpense(input, current);
          expenseId = expense.id;
          return { ...current, expenses: [...current.expenses, expense] };
        });
        return expenseId;
      },
      updateExpense: async (id, updates) => {
        await commit((current) => ({
          ...current,
          expenses: current.expenses.map((expense) =>
            expense.id === id
              ? appDataService.updateExpense(expense, updates, current)
              : expense,
          ),
        }));
      },
      deleteExpense: async (id) => {
        await commit((current) => ({
          ...current,
          expenses: current.expenses.filter((expense) => expense.id !== id),
        }));
      },
      updateSettings: async (updates) => {
        await commit((current) => ({
          ...current,
          settings: appDataService.updateSettings(current.settings, updates),
        }));
      },
    }),
    [commit, data, error, load, loading],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return context;
}
