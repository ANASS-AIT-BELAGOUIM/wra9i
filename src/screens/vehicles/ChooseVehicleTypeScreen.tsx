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
  bgColor: string;
}> = [
  {
    type: 'personal_car',
    description: 'Véhicule particulier\nou personnel',
    image: require('@/assets/images/vehicle-type-car-3d-v1.png') as number,
    bgColor: '#EFF6FF',
  },
  {
    type: 'taxi',
    description: 'Véhicule de transport\nde personnes',
    image: require('@/assets/images/vehicle-type-taxi-3d-v1.png') as number,
    bgColor: '#FEF9C3',
  },
  {
    type: 'truck',
    description: 'Véhicule utilitaire\nou de transport\nde marchandises',
    image: require('@/assets/images/vehicle-type-truck-3d-v1.png') as number,
    bgColor: '#DCFCE7',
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
          <Text style={styles.subtitle}>Sélectionnez le type de votre véhicule{'\n'}pour continuer</Text>
        </View>

        <View style={styles.optionsList}>
          {options.map((option) => (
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
    borderColor: 'rgba(13, 43, 69, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  headerBlock: {
    gap: 4,
    alignItems: 'flex-start',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'left',
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'left',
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
    borderRadius: radii.round,
    height: 72,
    justifyContent: 'center',
    width: 72,
    overflow: 'hidden',
  },
  optionImage: {
    width: 64,
    height: 64,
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
  chevronBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(13, 43, 69, 0.1)',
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
