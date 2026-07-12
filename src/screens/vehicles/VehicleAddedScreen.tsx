import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import React, { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, ConfettiSuccessIcon, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName } from '@/utils/vehicle';
import { vehicleTypeOptions } from '@/screens/vehicles/ChooseVehicleTypeScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleAdded'>;

export function VehicleAddedScreen({ navigation, route }: Props) {
  const { vehicles } = useAppData();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);
  const typeOption = vehicle ? vehicleTypeOptions.find((o) => o.type === vehicle.type) : null;

  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <Screen hasTabBar={false}>
      <View style={styles.container}>
        
        <View style={styles.header}>
          <ConfettiSuccessIcon />
          <Text style={styles.title}>Véhicule ajouté !</Text>
          <Text style={styles.description}>
            Votre véhicule a été ajouté avec succès.
          </Text>
        </View>

        {vehicle && (
          <AppCard style={styles.vehicleCard}>
            <View style={styles.heroContainer}>
              <View style={styles.heroImageWrapper}>
                {vehicle.photo ? (
                  <Image source={{ uri: vehicle.photo }} style={styles.photo} />
                ) : typeOption ? (
                  <View style={[styles.placeholder, { backgroundColor: typeOption.bgColor }]}>
                    <Image source={typeOption.image} style={{ width: 80, height: 80, resizeMode: 'contain', right: 2 }} />
                  </View>
                ) : (
                  <View style={styles.placeholder}>
                    <Ionicons color={colors.textSecondary} name="car-sport" size={60} />
                  </View>
                )}
              </View>
              <View style={styles.heroCopy}>
                <Text style={styles.heroTitle} numberOfLines={1}>
                  {vehicleName(vehicle.brand, vehicle.model)}
                </Text>
                
                {/* Custom License Plate Display inside Card */}
                <View style={styles.plateContainer}>
                  <View style={styles.maBlock}>
                    <Ionicons name="star" color="#C1272D" size={6} style={{ marginBottom: 1 }} />
                    <Text style={styles.maText}>MA</Text>
                  </View>
                  <Text style={styles.plateText}>{vehicle.licensePlate}</Text>
                </View>

              </View>
            </View>
          </AppCard>
        )}

        <View style={styles.actionsSection}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionIconBlock}>
              <Ionicons name="car-sport" size={14} color={colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Que voulez-vous faire maintenant ?</Text>
          </View>

          <AppCard style={styles.menuCard}>
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              onPress={() =>
                navigation.replace('VehicleDetails', {
                  vehicleId: route.params.vehicleId,
                })
              }
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="car-outline" size={20} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Voir les détails du véhicule</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
            
            <View style={styles.menuDivider} />
            
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              onPress={() => navigation.replace('ChooseVehicleType')}
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Ajouter un autre véhicule</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
            
            <View style={styles.menuDivider} />
            
            <Pressable
              style={({ pressed }) => [styles.menuItem, pressed && styles.menuItemPressed]}
              onPress={() => navigation.replace('MainTabs', { screen: 'Vehicles' })}
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="list-outline" size={20} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Voir la liste des véhicules</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </AppCard>
        </View>

        <View style={styles.footer}>
          <AppButton
            title="Retour au tableau de bord"
            onPress={() => navigation.replace('MainTabs', { screen: 'Dashboard' })}
            style={styles.mainButton}
          />
        </View>

      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    color: '#0A1E3F', // Darker blue for title
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
  },
  vehicleCard: {
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderRadius: radii.xl,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    backgroundColor: colors.surface,
  },
  heroContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  heroImageWrapper: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#F5F7FA', // Very light gray-blue background for the car
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCopy: {
    flex: 1,
    gap: spacing.sm,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  heroTitle: {
    color: '#0A1E3F', // Dark blue
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  plateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  maBlock: {
    backgroundColor: '#0F52BA',
    paddingHorizontal: 6,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  maText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
    marginTop: 2,
  },
  plateText: {
    paddingHorizontal: spacing.sm,
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  actionsSection: {
    flex: 1,
    zIndex: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  sectionIconBlock: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F0F6FF', // Light blue background
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: '#0A1E3F', // Dark blue
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  menuCard: {
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
    borderRadius: radii.xl,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    backgroundColor: colors.surface,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.md,
  },
  menuItemPressed: {
    opacity: 0.7,
  },
  menuIconBlock: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F0F6FF', // Light blue background
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    color: '#0A1E3F', // Dark blue
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  menuDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
  footer: {
    marginTop: spacing.xl,
    marginBottom: spacing.xxl,
    zIndex: 10,
  },
  mainButton: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
});
