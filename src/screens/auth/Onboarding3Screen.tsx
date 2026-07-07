import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { onboardingService } from '@/services/onboardingService';
import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding3'>;
const hero = require('../../assets/images/onboarding-reminders-hero.png');

export function Onboarding3Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={3}
      heroImage={hero}
      heroLabel="Rappels d’échéances"
      highlight="rappels"
      nextLabel="Continuer"
      onNext={async () => {
        await onboardingService.complete();
        navigation.replace('MainTabs');
      }}
      onSkip={async () => {
        await onboardingService.complete();
        navigation.replace('MainTabs');
      }}
      subtitle="Recevez des rappels utiles avant les échéances importantes."
      title="Recevez des"
    />
  );
}
