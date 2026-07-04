import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { OnboardingLayout } from './components/OnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding1'>;

const vehicleIllustration = require('../../assets/images/Gérez_vos_véhicules_facilement.png');

export function Onboarding1Screen({ navigation }: Props) {
  return (
    <OnboardingLayout
      illustrationImage={vehicleIllustration}
      illustrationLabel="Illustration de vos véhicules"
      onNext={() => navigation.navigate('Onboarding2')}
      onSkip={() => navigation.replace('NotificationPermission')}
      step={1}
      subtitle="Ajoutez vos voitures et motos pour retrouver toutes leurs informations dans un espace simple et sécurisé."
      title="Tous vos véhicules au même endroit"
    />
  );
}
