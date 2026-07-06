import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen, StateView } from '@/components';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentAdded'>;

export function DocumentAddedScreen({ navigation, route }: Props) {
  return (
    <Screen hasTabBar={false}>
      <StateView
        actionLabel="Voir le document"
        description="Son statut et ses rappels sont calculés automatiquement."
        icon="checkmark-circle-outline"
        onAction={() =>
          navigation.replace('ViewDocument', {
            documentId: route.params.documentId,
          })
        }
        title="Document ajouté"
        tone="success"
      />
    </Screen>
  );
}
