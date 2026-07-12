import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

type StepProgressProps = {
  currentStep: number;
  totalSteps: number;
};

export function StepProgress({ currentStep, totalSteps }: StepProgressProps) {
  const steps = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <View style={styles.container}>
      <View style={styles.pills}>
        {steps.map((step) => {
          const isActive = step === currentStep;
          const isPast = step < currentStep;
          return (
            <View
              key={step}
              style={[
                styles.pill,
                isActive && styles.pillActive,
                isPast && styles.pillPast,
              ]}
            />
          );
        })}
      </View>
      <Text style={styles.text}>
        Étape {currentStep} sur {totalSteps}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  pills: {
    flexDirection: 'row',
    gap: 6,
  },
  pill: {
    height: 4,
    width: 24,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
  },
  pillPast: {
    backgroundColor: colors.primary,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  text: {
    color: '#64748B',
    fontSize: typography.sizes.small,
    fontWeight: '500',
  },
});
