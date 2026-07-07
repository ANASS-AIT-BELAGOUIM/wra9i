import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { onboardingService } from '@/services/onboardingService';
import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding2'>;
const hero = require('../../assets/images/onboarding-vehicles-hero.png');

export function Onboarding2Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={2}
      heroImage={hero}
      heroLabel="Gestion des véhicules"
      highlight="simplement"
      nextLabel="Suivant"
      onNext={() => navigation.navigate('Onboarding3')}
      onSkip={async () => {
        await onboardingService.complete();
        navigation.replace('MainTabs');
      }}
      subtitle={"Ajoutez vos véhicules et suivez tous les\ndocuments, entretiens et dépenses en un clic."}
      title="Gérez vos véhicules"
    />
  );
}
