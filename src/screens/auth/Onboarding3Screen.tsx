import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding3'>;
const hero = require('../../assets/images/onboarding-reminders-hero-v2.png');

export function Onboarding3Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={3}
      heroImage={hero}
      heroLabel="Rappels d’échéances"
      highlight="rappels"
      nextLabel="Continuer"
      onNext={() => navigation.replace('NotificationPermission')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Recevez des rappels utiles avant les échéances importantes."
      title="Recevez des"
    />
  );
}
