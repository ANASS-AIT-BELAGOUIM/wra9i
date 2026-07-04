import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { OnboardingLayout } from './components/OnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding2'>;

const documentsIllustration = require('../../assets/images/Organisez_vos_documents.png');

export function Onboarding2Screen({ navigation }: Props) {
  return (
    <OnboardingLayout
      illustrationImage={documentsIllustration}
      illustrationLabel="Illustration de vos documents"
      onNext={() => navigation.navigate('Onboarding3')}
      onSkip={() => navigation.replace('NotificationPermission')}
      step={2}
      subtitle="Centralisez assurance, carte grise et contrôle technique pour les retrouver quand vous en avez besoin."
      title="Vos documents toujours accessibles"
    />
  );
}
