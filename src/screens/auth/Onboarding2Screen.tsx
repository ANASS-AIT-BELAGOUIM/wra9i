import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding2'>;

const documentsHero = require('../../assets/images/onboarding-documents-hero-v2.png');

export function Onboarding2Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={2}
      heroImage={documentsHero}
      heroLabel="Documents de véhicule organisés avec leurs échéances"
      highlight="documents"
      nextLabel="Suivant"
      onNext={() => navigation.navigate('Onboarding3')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Ajoutez, classez et retrouvez tous vos documents importants en un seul endroit."
      title="Organisez vos"
    />
  );
}
