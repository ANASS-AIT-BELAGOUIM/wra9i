import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;
const hero = require('../../assets/images/onboarding-vehicles-hero-v2.png');

export function Onboarding1Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={1}
      heroImage={hero}
      heroLabel="Gestion des véhicules"
      highlight="simplement"
      nextLabel="Commencer"
      onNext={() => navigation.navigate('Onboarding2')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Ajoutez vos véhicules et retrouvez leurs informations au même endroit."
      title="Gérez vos véhicules"
    />
  );
}
