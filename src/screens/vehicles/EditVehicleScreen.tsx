import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, DeleteVehicleModal, LicensePlate, Screen, StateView, StepProgress } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName } from '@/utils/vehicle';

import { VehicleForm } from './VehicleForm';

type Props = NativeStackScreenProps<RootStackParamList, 'EditVehicle'>;

export function EditVehicleScreen({ navigation, route }: Props) {
  const { updateVehicle, deleteVehicle, vehicles } = useVehicle();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  if (!vehicle) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Ce véhicule a peut-être été supprimé."
          icon="car-outline"
          onAction={() => navigation.goBack()}
          title="Véhicule introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  const handleConfirmDelete = () => {
    setDeleteModalVisible(false);
    void deleteVehicle(vehicle.id)
      .then(() => navigation.navigate('MainTabs', { screen: 'Vehicles' }))
      .catch(() => Alert.alert('Suppression impossible', 'Vos données sont conservées. Réessayez.'));
  };

  const MiniHero = (
    <View style={styles.heroContainer}>
      <View style={styles.stepContainer}>
        <StepProgress currentStep={3} totalSteps={5} />
      </View>
      <AppCard style={styles.miniHero}>
        <View style={styles.heroImageWrapper}>
          {vehicle.photo ? (
            <Image source={{ uri: vehicle.photo }} style={styles.photo} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons color={colors.white} name="car-sport-outline" size={48} />
            </View>
          )}
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
          <LicensePlate plate={vehicle.licensePlate} />
          <View style={styles.heroActiveBadge}>
            <View style={styles.activeDot} />
            <Text style={styles.activeText}>Actif</Text>
          </View>
        </View>
      </AppCard>
    </View>
  );

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier un véhicule"
        align="center"
        action={
          <Pressable onPress={() => setDeleteModalVisible(true)} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        }
      />
      <VehicleForm
        initial={vehicle}
        headerComponent={MiniHero}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          const duplicate = vehicles.some(
            (item) =>
              item.id !== vehicle.id &&
              item.licensePlate.toLocaleUpperCase('fr') ===
                values.licensePlate.toLocaleUpperCase('fr'),
          );
          if (duplicate) {
            Alert.alert(
              'Immatriculation déjà utilisée',
              'Choisissez une autre immatriculation.',
            );
            return;
          }
          try {
            await updateVehicle(vehicle.id, values);
            Alert.alert('Modifications enregistrées', 'Le véhicule a été mis à jour.');
            navigation.goBack();
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        type={vehicle.type}
      />
      
      <DeleteVehicleModal
        visible={deleteModalVisible}
        vehicleName={vehicleName(vehicle.brand, vehicle.model)}
        onCancel={() => setDeleteModalVisible(false)}
        onConfirm={handleConfirmDelete}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroContainer: {
    marginBottom: spacing.md,
  },
  stepContainer: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  miniHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radii.xl,
  },
  heroImageWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b0b8c1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: spacing.sm,
    alignItems: 'flex-start',
  },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  heroActiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm,
    gap: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  activeText: {
    color: colors.success,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
});
