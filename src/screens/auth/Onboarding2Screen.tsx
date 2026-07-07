import type { NativeStackScreenProps } from '@react-navigation/native-stack';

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
      onSkip={() => navigation.replace('Login')}
      subtitle="Ajoutez vos véhicules et retrouvez leurs informations au même endroit."
      title="Gérez vos véhicules"
    />
  );
}
