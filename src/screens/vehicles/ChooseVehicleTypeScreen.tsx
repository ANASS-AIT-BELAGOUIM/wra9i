import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';
import { vehicleTypeLabels } from '@/utils/vehicle';

const options: Array<{
  type: VehicleType;
  description: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
}> = [
  {
    type: 'personal_car',
    description: 'Votre voiture personnelle',
    icon: 'car-sport-outline',
  },
  {
    type: 'taxi',
    description: 'Transport professionnel de personnes',
    icon: 'car-outline',
  },
  {
    type: 'truck',
    description: 'Transport de marchandises',
    icon: 'bus-outline',
  },
];

export function ChooseVehicleTypeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        subtitle="Choisissez une catégorie prise en charge."
        title="Type de véhicule"
        align="center"
      />
      {options.map((option) => (
        <AppCard
          key={option.type}
          onPress={() =>
            navigation.navigate('AddVehicle', { vehicleType: option.type })
          }
          style={styles.option}
        >
          <View style={styles.icon}>
            <Ionicons color={colors.primary} name={option.icon} size={26} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>{vehicleTypeLabels[option.type]}</Text>
            <Text style={styles.description}>{option.description}</Text>
          </View>
          <Ionicons color={colors.textDisabled} name="chevron-forward" size={18} />
        </AppCard>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.card,
    padding: spacing.md,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
});
