import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { MaintenanceForm } from './MaintenanceForm';

type Props = NativeStackScreenProps<RootStackParamList, 'EditMaintenance'>;

export function EditMaintenanceScreen({ navigation, route }: Props) {
  const { maintenance, updateMaintenance } = useMaintenance();
  const { vehicles } = useVehicle();
  const record = maintenance.find(
    (item) => item.id === route.params.maintenanceId,
  );

  if (!record) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Cet entretien a peut-être été supprimé."
          onAction={() => navigation.goBack()}
          title="Entretien introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier l’entretien"
        align="center"
      />
      <MaintenanceForm
        initial={record}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          try {
            await updateMaintenance(record.id, values);
            Alert.alert('Entretien mis à jour', 'Les modifications sont enregistrées.');
            navigation.goBack();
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
