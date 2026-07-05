import { DashboardEmptyScreen } from './DashboardEmptyScreen';
import { DashboardPopulatedScreen } from './DashboardPopulatedScreen';
import { useVehicle } from '@/context/VehicleContext';

export function DashboardScreen() {
  const { vehicle } = useVehicle();

  return vehicle ? <DashboardPopulatedScreen /> : <DashboardEmptyScreen />;
}
