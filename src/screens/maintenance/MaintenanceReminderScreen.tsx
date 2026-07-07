import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, LicensePlate } from '@/components';
import { useMaintenance } from '@/context/MaintenanceContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'MaintenanceReminder'>;

export function MaintenanceReminderScreen({ navigation, route }: Props) {
  const { maintenance } = useMaintenance();
  const { vehicles } = useVehicle();

  const record = maintenance.find((r) => r.id === route.params.maintenanceId);
  const vehicle = vehicles.find((v) => v.id === record?.vehicleId);

  if (!record || !vehicle) {
    return (
      <Screen>
        <AppHeader onBack={() => navigation.goBack()} title="Rappel introuvable" />
        <View style={styles.center}>
          <Text style={styles.errorText}>Ce rappel concerne un entretien supprimé.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        title="Rappel d'entretien"
        onBack={() => navigation.goBack()}
        align="center"
      />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Illustration */}
        <View style={styles.hero}>
          <Image
            source={require('@/assets/images/Rappel entretien.png')}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        <Text style={styles.title}>Entretien à venir</Text>
        <Text style={styles.description}>
          Un entretien est prévu très prochainement pour votre véhicule. N'oubliez pas de prendre rendez-vous !
        </Text>

        <AppCard style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIconWrap}>
              <Ionicons name="time-outline" size={24} color={colors.warning} />
            </View>
            <View style={styles.summaryTexts}>
              <Text style={styles.summaryType}>{record.type}</Text>
              <Text style={styles.summaryDate}>
                Prévu le : {record.nextMaintenanceDate ? formatDate(record.nextMaintenanceDate) : 'Date inconnue'}
              </Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.vehicleRow}>
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
              <LicensePlate plate={vehicle.licensePlate} />
            </View>
            <Ionicons name="car-sport" size={40} color={colors.primarySoft} />
          </View>

          {record.garage && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Ionicons name="location-outline" size={20} color={colors.textSecondary} />
                <Text style={styles.infoValue}>Garage habituel : {record.garage}</Text>
              </View>
            </>
          )}
        </AppCard>

      </ScrollView>
      <View style={styles.actions}>
        <AppButton
          title="Marquer comme fait"
          onPress={() => {
            navigation.navigate('AddMaintenance', { vehicleId: vehicle.id });
          }}
        />
        <AppButton
          title="Plus tard"
          variant="outline"
          onPress={() => navigation.goBack()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
  },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  heroImage: {
    width: '100%',
    height: 200,
  },
  title: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.lineHeights.body,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  summaryCard: {
    padding: spacing.md,
    gap: spacing.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTexts: {
    flex: 1,
  },
  summaryType: {
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: 4,
  },
  summaryDate: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.warning,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  vehicleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vehicleInfo: {
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  vehicleName: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoValue: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
  },
  actions: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
});
