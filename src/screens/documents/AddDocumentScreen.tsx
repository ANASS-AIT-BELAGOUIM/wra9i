import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { DocumentForm } from './DocumentForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDocument'>;

export function AddDocumentScreen({ navigation, route }: Props) {
  const { addDocument } = useDocuments();
  const { vehicles } = useVehicle();

  if (vehicles.length === 0) {
    return (
      <Screen>
        <AppHeader
          onBack={() => navigation.goBack()}
          title="Ajouter un document"
          align="center"
        />
        <StateView
          actionLabel="Ajouter un véhicule"
          description="Chaque document doit être rattaché à un véhicule."
          icon="car-outline"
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
        title="Ajouter un document"
        align="center"
      />
      <DocumentForm
        initialVehicleId={route.params?.vehicleId}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          try {
            const documentId = await addDocument(values);
            navigation.replace('DocumentAdded', { documentId });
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
