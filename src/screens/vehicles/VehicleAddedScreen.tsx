import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, LicensePlate, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleAdded'>;

export function VehicleAddedScreen({ navigation, route }: Props) {
  const { vehicles } = useAppData();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);

  return (
    <Screen hasTabBar={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.iconOuter}>
            <View style={styles.iconInner}>
              <Ionicons name="checkmark" size={32} color={colors.success} />
            </View>
          </View>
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
                ) : (
                  <View style={styles.placeholder}>
                    <Ionicons color={colors.white} name="car-sport-outline" size={32} />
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
              style={styles.menuItem}
              onPress={() =>
                navigation.replace('VehicleDetails', {
                  vehicleId: route.params.vehicleId,
                })
              }
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="car-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Voir les détails du véhicule</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              style={styles.menuItem}
              onPress={() => navigation.replace('ChooseVehicleType')}
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="document-text-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Ajouter un autre véhicule</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </Pressable>
            <View style={styles.menuDivider} />
            <Pressable
              style={styles.menuItem}
              onPress={() => navigation.replace('MainTabs', { screen: 'Vehicles' })}
            >
              <View style={styles.menuIconBlock}>
                <Ionicons name="list-outline" size={18} color={colors.primary} />
              </View>
              <Text style={styles.menuText}>Voir la liste des véhicules</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
            </Pressable>
          </AppCard>
        </View>

        <View style={styles.footer}>
          <AppButton
            title="Retour au tableau de bord"
            onPress={() => navigation.replace('MainTabs', { screen: 'Dashboard' })}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: 64,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  iconOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F0FDF4', // Very light green
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  iconInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 4,
    borderColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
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
    marginBottom: spacing.xxl,
  },
  heroContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  heroImageWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.backgroundSubtle,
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
    gap: 6,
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
  actionsSection: {
    flex: 1,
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
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  menuCard: {
    paddingVertical: 0,
    paddingHorizontal: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  menuIconBlock: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(13, 43, 69, 0.06)',
  },
  footer: {
    paddingBottom: 64,
  },
});
