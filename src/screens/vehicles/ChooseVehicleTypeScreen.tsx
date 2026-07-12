import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { Image, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';

import { AppCard, AppHeader, Screen, StepProgress } from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';
import { vehicleTypeLabels } from '@/utils/vehicle';

export const vehicleTypeOptions: Array<{
  type: VehicleType;
  description: string;
  image: number;
  bgColor: string;
}> = [
  {
    type: 'personal_car',
    description: 'Usage personnel',
    image: require('@/assets/images/vehicle-type-car-3d-v1.png') as number,
    bgColor: '#EFF6FF',
  },
  {
    type: 'taxi',
    description: 'Transport de personnes',
    image: require('@/assets/images/vehicle-type-taxi-3d-v1.png') as number,
    bgColor: '#FEF9C3',
  },
  {
    type: 'truck',
    description: 'Marchandises & Utilitaires',
    image: require('@/assets/images/vehicle-type-truck-3d-v1.png') as number,
    bgColor: '#DCFCE7',
  },
  {
    type: 'motorcycle',
    description: 'Deux roues',
    image: require('@/assets/images/vehicle-type-moto-3d-v1.png') as number,
    bgColor: '#FCE7F3',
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
          <Pressable onPress={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={colors.text} />
          </Pressable>
        }
      />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <StepProgress currentStep={1} totalSteps={2} />

        <View style={styles.headerBlock}>
          <Text style={styles.title}>Choisir le type de véhicule</Text>
          <Text style={styles.subtitle}>Sélectionnez le type de votre véhicule{'\n'}pour continuer</Text>
        </View>

        <View style={styles.optionsList}>
          {vehicleTypeOptions.map((option) => (
            <AppCard
              key={option.type}
              onPress={() => navigation.navigate('AddVehicle', { vehicleType: option.type })}
              style={styles.option}
            >
              <View style={[styles.iconCircle, { backgroundColor: option.bgColor }]}>
                <Image source={option.image} style={styles.optionImage} />
              </View>
              <View style={styles.copy}>
                <Text style={styles.optionTitle}>{vehicleTypeLabels[option.type]}</Text>
                <Text style={styles.optionDescription}>{option.description}</Text>
              </View>
              <View style={styles.chevronBtn}>
                <Ionicons color={colors.text} name="chevron-forward" size={16} />
              </View>
            </AppCard>
          ))}
        </View>

        <View style={styles.alert}>
          <View style={styles.alertIconBlock}>
            <Ionicons name="shield-checkmark-outline" size={24} color={colors.primary} />
          </View>
          <View style={styles.alertCopy}>
            <Text style={styles.alertText}>
              Vous pourrez ajouter plus de détails{'\n'}sur votre véhicule à l'étape suivante.
            </Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
    gap: spacing.xl,
  },
  headerBlock: {
    gap: 4,
    alignItems: 'flex-start',
  },
  title: {
    color: '#0D2B45',
    fontSize: 22,
    fontWeight: typography.weights.bold,
    textAlign: 'left',
  },
  subtitle: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'left',
  },
  optionsList: {
    gap: spacing.md,
  },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.xl,
    padding: 20,
    ...shadows.soft,
  },
  iconCircle: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 76,
    justifyContent: 'center',
    width: 76,
    overflow: 'hidden',
  },
  optionImage: {
    width: 68,
    height: 68,
    resizeMode: 'contain',
    right: 2,
  },
  copy: {
    flex: 1,
    gap: 4,
    marginLeft: 4,
  },
  optionTitle: {
    color: '#0D2B45',
    fontSize: 17,
    fontWeight: typography.weights.bold,
  },
  optionDescription: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 18,
  },
  chevronBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alert: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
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
    color: '#0D2B45',
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '500',
  },
});
