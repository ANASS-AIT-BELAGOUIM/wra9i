import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Image, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';

import { AppCard, AppHeader, Screen, StepProgress } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';
import { vehicleTypeLabels } from '@/utils/vehicle';

const options: Array<{
  type: VehicleType;
  description: string;
  image: number;
}> = [
  {
    type: 'personal_car',
    description: 'Votre voiture personnelle',
    image: require('@/assets/images/vehicle-type-car-3d-v1.png') as number,
  },
  {
    type: 'taxi',
    description: 'Transport professionnel de personnes',
    image: require('@/assets/images/vehicle-type-taxi-3d-v1.png') as number,
  },
  {
    type: 'truck',
    description: 'Transport de marchandises',
    image: require('@/assets/images/vehicle-type-truck-3d-v1.png') as number,
  },
];

export function ChooseVehicleTypeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Ajouter un véhicule"
        align="center"
        action={
          <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        }
      />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <StepProgress currentStep={1} totalSteps={5} />

        <View style={styles.headerBlock}>
          <Text style={styles.title}>Choisir le type de véhicule</Text>
          <Text style={styles.subtitle}>Choisissez une catégorie prise en charge.</Text>
        </View>

        <View style={styles.optionsList}>
          {options.map((option) => (
            <AppCard
              key={option.type}
              onPress={() => navigation.navigate('AddVehicle', { vehicleType: option.type })}
              style={styles.option}
            >
              <View style={styles.iconCircle}>
                <Image source={option.image} style={styles.optionImage} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.optionTitle}>{vehicleTypeLabels[option.type]}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              <Ionicons color={colors.primary} name="chevron-forward" size={20} />
            </AppCard>
          ))}
        </View>

        <View style={styles.alert}>
          <View style={styles.alertIconBlock}>
            <Ionicons name="information-circle-outline" size={24} color={colors.primary} />
          </View>
          <View style={styles.alertCopy}>
            <Text style={styles.alertText}>
              Vous pourrez ajouter plus de détails (marque, modèle, année) à l'étape suivante.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  closeBtn: {
    padding: spacing.xs,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerBlock: {
    gap: 4,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
  },
  optionsList: {
    gap: spacing.md,
  },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: '#F0F6FF', // Soft primary blue background
    borderRadius: radii.round,
    height: 56,
    justifyContent: 'center',
    width: 56,
    overflow: 'hidden', // Make sure image doesn't overflow circle
  },
  optionImage: {
    width: 44,
    height: 44,
    resizeMode: 'contain',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  optionDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  alert: {
    flexDirection: 'row',
    backgroundColor: '#F0F6FF',
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  alertIconBlock: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCopy: {
    flex: 1,
  },
  alertText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: 20,
  },
});
