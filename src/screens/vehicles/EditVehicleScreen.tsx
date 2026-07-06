import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { VehicleForm } from './VehicleForm';

type Props = NativeStackScreenProps<RootStackParamList, 'EditVehicle'>;

export function EditVehicleScreen({ navigation, route }: Props) {
  const { updateVehicle, vehicles } = useVehicle();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);

  if (!vehicle) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Ce véhicule a peut-être été supprimé."
          icon="car-outline"
          onAction={() => navigation.goBack()}
          title="Véhicule introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier le véhicule"
        align="center"
      />
      <VehicleForm
        initial={vehicle}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          const duplicate = vehicles.some(
            (item) =>
              item.id !== vehicle.id &&
              item.licensePlate.toLocaleUpperCase('fr') ===
                values.licensePlate.toLocaleUpperCase('fr'),
          );
          if (duplicate) {
            Alert.alert(
              'Immatriculation déjà utilisée',
              'Choisissez une autre immatriculation.',
            );
            return;
          }
          try {
            await updateVehicle(vehicle.id, values);
            Alert.alert('Modifications enregistrées', 'Le véhicule a été mis à jour.');
            navigation.goBack();
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        type={vehicle.type}
      />
    </Screen>
  );
}
