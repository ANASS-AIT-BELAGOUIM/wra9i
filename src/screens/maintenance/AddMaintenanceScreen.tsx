import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { MaintenanceForm } from './MaintenanceForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddMaintenance'>;

export function AddMaintenanceScreen({ navigation, route }: Props) {
  const { addMaintenance } = useMaintenance();
  const { vehicles } = useVehicle();

  if (vehicles.length === 0) {
    return (
      <Screen>
        <AppHeader
          onBack={() => navigation.goBack()}
          title="Ajouter un entretien"
          align="center"
        />
        <StateView
          actionLabel="Ajouter un véhicule"
          description="Chaque entretien doit être rattaché à un véhicule."
          onAction={() => navigation.navigate('ChooseVehicleType')}
          title="Aucun véhicule"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Ajouter un entretien"
        align="center"
      />
      <MaintenanceForm
        initialVehicleId={route.params?.vehicleId}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          try {
            const maintenanceId = await addMaintenance(values);
            // Navigate to success screen instead of Alert
            navigation.replace('MaintenanceAdded', { maintenanceId: maintenanceId || 'temp' });
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        vehicles={vehicles}
      />
    </Screen>
  );
}
