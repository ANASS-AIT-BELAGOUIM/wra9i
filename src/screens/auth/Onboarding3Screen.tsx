import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '@/types';

import { OnboardingLayout } from './components/OnboardingLayout';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding3'>;

const remindersIllustration = require('../../assets/images/Recevez_des_rappels.png');

export function Onboarding3Screen({ navigation }: Props) {
  return (
    <OnboardingLayout
      illustrationImage={remindersIllustration}
      illustrationLabel="Illustration des rappels"
      nextLabel="Commencer"
      onNext={() => navigation.replace('NotificationPermission')}
      onSkip={() => navigation.replace('NotificationPermission')}
      step={3}
      subtitle="Suivez les entretiens, les dépenses et les échéances importantes sans rien oublier."
      title="Anticipez chaque échéance"
    />
  );
}
