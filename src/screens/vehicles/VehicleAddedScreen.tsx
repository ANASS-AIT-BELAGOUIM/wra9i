import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen, StateView } from '@/components';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleAdded'>;

export function VehicleAddedScreen({ navigation, route }: Props) {
  return (
    <Screen hasTabBar={false}>
      <StateView
        actionLabel="Voir le véhicule"
        description="Vous pouvez maintenant ajouter ses documents, entretiens et dépenses."
        icon="checkmark-circle-outline"
        onAction={() =>
          navigation.replace('VehicleDetails', {
            vehicleId: route.params.vehicleId,
          })
        }
        title="Véhicule ajouté"
        tone="success"
      />
    </Screen>
  );
}
