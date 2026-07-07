import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { onboardingService } from '@/services/onboardingService';
import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;
const hero = require('../../assets/images/onboarding-documents-hero.png');

export function Onboarding1Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={1}
      heroImage={hero}
      heroLabel="Documents de véhicule organisés"
      highlight="documents"
      nextLabel="Suivant"
      onNext={() => navigation.navigate('Onboarding2')}
      onSkip={async () => {
        await onboardingService.complete();
        navigation.replace('MainTabs');
      }}
      subtitle={"Ajoutez, classez et retrouvez tous vos\ndocuments importants en un seul endroit."}
      title="Organisez vos"
    />
  );
}
