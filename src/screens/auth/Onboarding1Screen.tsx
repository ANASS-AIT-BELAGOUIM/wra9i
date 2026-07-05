import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;

const vehicleHero = require('../../assets/images/onboarding-vehicles-hero-v2.png');

export function Onboarding1Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={1}
      heroImage={vehicleHero}
      heroLabel="Tableau de gestion d'un véhicule, de ses documents et de ses rappels"
      highlight="facilement"
      nextLabel="Commencer"
      onNext={() => navigation.navigate('Onboarding2')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Ajoutez vos véhicules et suivez tous les documents, entretiens et dépenses en un clic."
      title="Gérez vos véhicules"
    />
  );
}
