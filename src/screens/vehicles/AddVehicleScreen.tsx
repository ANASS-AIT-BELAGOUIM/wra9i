import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { VehicleForm } from './VehicleForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddVehicle'>;

export function AddVehicleScreen({ navigation, route }: Props) {
  const { addVehicle, vehicles } = useVehicle();

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Ajouter un véhicule"
        align="center"
      />
      <VehicleForm
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          const duplicate = vehicles.some(
            (vehicle) =>
              vehicle.licensePlate.toLocaleUpperCase('fr') ===
              values.licensePlate.toLocaleUpperCase('fr'),
          );
          if (duplicate) {
            Alert.alert(
              'Véhicule déjà enregistré',
              'Cette immatriculation est déjà utilisée.',
            );
            return;
          }
          try {
            const vehicleId = await addVehicle(values);
            navigation.replace('VehicleAdded', { vehicleId });
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        type={route.params.vehicleType}
      />
    </Screen>
  );
}
