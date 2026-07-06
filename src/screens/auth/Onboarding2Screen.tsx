import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding2'>;
const hero = require('../../assets/images/onboarding-documents-hero-v2.png');

export function Onboarding2Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={2}
      heroImage={hero}
      heroLabel="Documents de véhicule organisés"
      highlight="documents"
      nextLabel="Suivant"
      onNext={() => navigation.navigate('Onboarding3')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Classez les documents importants et suivez leurs dates d’expiration."
      title="Organisez vos"
    />
  );
}
