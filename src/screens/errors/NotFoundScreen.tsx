import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Screen, StateView } from '@/components';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotFound'>;

export function NotFoundScreen({ navigation }: Props) {
  return (
    <Screen hasTabBar={false}>
      <StateView
        actionLabel="Retour au tableau de bord"
        description="La page demandée n’existe pas ou n’est plus disponible."
        icon="compass-outline"
        onAction={() =>
          navigation.replace('MainTabs', { screen: 'Dashboard' })
        }
        title="Page introuvable"
        tone="error"
      />
    </Screen>
  );
}
