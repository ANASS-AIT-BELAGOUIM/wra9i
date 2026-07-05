import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { ShowcaseOnboardingLayout } from './components/ShowcaseOnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding3'>;

const remindersHero = require('../../assets/images/onboarding-reminders-hero-v2.png');

export function Onboarding3Screen({ navigation }: Props) {
  return (
    <ShowcaseOnboardingLayout
      activeDot={3}
      heroImage={remindersHero}
      heroLabel="Rappels d'assurance, de visite technique et d'entretien"
      highlight="rappels"
      nextLabel="Suivant"
      onNext={() => navigation.replace('NotificationPermission')}
      onSkip={() => navigation.replace('NotificationPermission')}
      subtitle="Ne manquez plus aucune échéance importante grâce aux notifications."
      title="Recevez des"
    />
  );
}
