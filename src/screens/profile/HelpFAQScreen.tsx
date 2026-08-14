import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text } from 'react-native';

import { AppCard, AppHeader, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'HelpFAQ'>;

const questions = [
  {
    question: 'Wra9i fonctionne-t-il sans Internet ?',
    answer:
      'Oui. Les véhicules, documents et rappels restent disponibles 100% hors ligne.',
  },
  {
    question: 'Où sont enregistrées mes données ?',
    answer:
      'Elles sont enregistrées localement sur cet appareil. Le MVP ne transmet aucune donnée vers un serveur externe.',
  },
  {
    question: 'Comment recevoir les rappels ?',
    answer:
      'Ajoutez une date d’expiration à un document, puis autorisez les notifications dans les réglages du téléphone.',
  },
  {
    question: 'Que se passe-t-il si je supprime un véhicule ?',
    answer:
      'Après confirmation, ses documents et rappels associés sont définitivement supprimés de l’appareil.',
  },
] as const;

export function HelpFAQScreen({ navigation }: Props) {
  return (
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Aide / FAQ"
        align="center"
      />
      {questions.map((item) => (
        <AppCard key={item.question} style={styles.card} padding="large">
          <Text style={styles.question}>{item.question}</Text>
          <Text style={styles.answer}>{item.answer}</Text>
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    borderRadius: radii.card,
  },
  question: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  answer: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
});
