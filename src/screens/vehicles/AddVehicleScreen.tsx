import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppHeader, Screen, StepProgress } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

import { VehicleForm } from './VehicleForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddVehicle'>;

export function AddVehicleScreen({ navigation, route }: Props) {
  const { addVehicle, vehicles } = useVehicle();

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
      <VehicleForm
        headerComponent={
          <View style={styles.stepContainer}>
            <StepProgress currentStep={2} totalSteps={5} />
          </View>
        }
        isAddMode={true}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          const duplicate = vehicles.some(
            (vehicle) =>
              vehicle.licensePlate.toLocaleUpperCase('fr') ===
              values.licensePlate.toLocaleUpperCase('fr'),
          );
          if (duplicate) {
            Alert.alert(
              'Véhicule déjà enregistré',
              'Cette immatriculation est déjà utilisée.',
            );
            return;
          }
          try {
            const vehicleId = await addVehicle(values);
            navigation.replace('VehicleAdded', { vehicleId });
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        type={route.params.vehicleType}
      />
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
  stepContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
});
