import type { NativeStackScreenProps } from '@react-navigation/native-stack';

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
      onSkip={() => navigation.replace('Login')}
      subtitle="Classez les documents importants et suivez leurs dates d’expiration."
      title="Organisez vos"
    />
  );
}
