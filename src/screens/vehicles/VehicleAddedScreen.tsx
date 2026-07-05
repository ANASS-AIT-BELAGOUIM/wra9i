import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useVehicle, type Vehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleAdded'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const vehicleImages: Record<VehicleType, number> = {
  Camion: require('../../assets/images/vehicle-type-truck-3d-v1.png'),
  Moto: require('../../assets/images/vehicle-type-moto-3d-v1.png'),
  Taxi: require('../../assets/images/vehicle-type-taxi-3d-v1.png'),
  Voiture: require('../../assets/images/vehicle-type-car-3d-v1.png'),
};

export function VehicleAddedScreen({ navigation, route }: Props) {
  const { vehicles } = useVehicle();
  const vehicle = vehicles.find((item) => item.id === route.params.vehicleId);

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Véhicule introuvable</Text>
          <Pressable
            onPress={() => navigation.replace('MainTabs', { screen: 'Vehicles' })}
            style={styles.dashboardButton}
          >
            <Text style={styles.dashboardButtonText}>Voir mes véhicules</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <SuccessMark />
          <View style={styles.heading}>
            <Text style={styles.title}>Véhicule ajouté !</Text>
            <Text style={styles.subtitle}>
              Votre véhicule a été ajouté avec succès.
            </Text>
          </View>

          <VehicleSummary vehicle={vehicle} />

          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Ionicons color={colors.primary} name="car-sport-outline" size={23} />
            </View>
            <Text style={styles.sectionTitle}>
              Que voulez-vous faire maintenant ?
            </Text>
          </View>

          <View style={styles.actionsCard}>
            <ActionRow
              icon="car-sport-outline"
              label="Voir les détails du véhicule"
              onPress={() =>
                navigation.replace('VehicleDetails', { vehicleId: vehicle.id })
              }
            />
            <View style={styles.divider} />
            <ActionRow
              icon="add-circle-outline"
              label="Ajouter un autre véhicule"
              onPress={() => navigation.replace('ChooseVehicleType')}
            />
            <View style={styles.divider} />
            <ActionRow
              icon="list-outline"
              label="Voir la liste des véhicules"
              onPress={() =>
                navigation.replace('MainTabs', { screen: 'Vehicles' })
              }
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.replace('MainTabs', { screen: 'Dashboard' })
            }
            style={({ pressed }) => [
              styles.dashboardButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.dashboardButtonText}>Retour au tableau de bord</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SuccessMark() {
  return (
    <View style={styles.successArea}>
      <View style={[styles.confetti, styles.confettiOne]} />
      <View style={[styles.confetti, styles.confettiTwo]} />
      <View style={[styles.confetti, styles.confettiThree]} />
      <View style={[styles.confetti, styles.confettiFour]} />
      <View style={styles.successGlow}>
        <View style={styles.successCircle}>
          <Ionicons color="#18C879" name="checkmark" size={66} />
        </View>
      </View>
    </View>
  );
}

function VehicleSummary({ vehicle }: { vehicle: Vehicle }) {
  const source = vehicle.imageUri
    ? { uri: vehicle.imageUri }
    : vehicleImages[vehicle.type];

  return (
    <View style={styles.vehicleCard}>
      <View style={styles.vehicleImageWrap}>
        <Image
          accessibilityLabel={`${vehicle.brand} ${vehicle.model}`}
          resizeMode={vehicle.imageUri ? 'cover' : 'contain'}
          source={source}
          style={styles.vehicleImage}
        />
      </View>
      <View style={styles.vehicleCopy}>
        <Text numberOfLines={2} style={styles.vehicleName}>
          {vehicle.brand} {vehicle.model}
        </Text>
        <View style={styles.plate}>
          <View style={styles.countryBadge}>
            <Text style={styles.countryStar}>✦</Text>
            <Text style={styles.countryText}>MA</Text>
          </View>
          <Text numberOfLines={1} style={styles.plateText}>
            {vehicle.registration}
          </Text>
        </View>
        <View style={styles.activePill}>
          <View style={styles.activeDot} />
          <Text style={styles.activeText}>Actif</Text>
        </View>
      </View>
    </View>
  );
}

function ActionRow({
  icon,
  label,
  onPress,
}: {
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}
    >
      <View style={styles.actionIcon}>
        <Ionicons color={colors.primary} name={icon} size={24} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
      <Ionicons color="#5874A3" name="chevron-forward" size={23} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 760,
    paddingHorizontal: spacing.mdLg,
    width: '100%',
  },
  successArea: {
    alignItems: 'center',
    height: 230,
    justifyContent: 'flex-end',
    position: 'relative',
  },
  successGlow: {
    alignItems: 'center',
    backgroundColor: '#E7FAF2',
    borderRadius: radii.round,
    height: 170,
    justifyContent: 'center',
    width: 170,
  },
  successCircle: {
    alignItems: 'center',
    borderColor: '#18C879',
    borderRadius: radii.round,
    borderWidth: 6,
    height: 98,
    justifyContent: 'center',
    width: 98,
  },
  confetti: {
    backgroundColor: '#36D894',
    borderRadius: radii.xs,
    height: 10,
    position: 'absolute',
    width: 10,
  },
  confettiOne: {
    left: '25%',
    top: 88,
    transform: [{ rotate: '25deg' }],
  },
  confettiTwo: {
    right: '24%',
    top: 74,
    transform: [{ rotate: '-35deg' }],
  },
  confettiThree: {
    left: '29%',
    top: 155,
    transform: [{ rotate: '50deg' }],
  },
  confettiFour: {
    right: '27%',
    top: 150,
    transform: [{ rotate: '20deg' }],
  },
  heading: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  title: {
    color: '#0B2B5A',
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: '#5874A3',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
    textAlign: 'center',
  },
  vehicleCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 190,
    padding: spacing.md,
    ...shadows.card,
  },
  vehicleImageWrap: {
    aspectRatio: 1.15,
    backgroundColor: '#F0F5FF',
    borderRadius: radii.round,
    overflow: 'hidden',
    width: '45%',
  },
  vehicleImage: {
    height: '100%',
    width: '100%',
  },
  vehicleCopy: {
    alignItems: 'flex-start',
    flex: 1,
    gap: spacing.mdSm,
    minWidth: 0,
  },
  vehicleName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  plate: {
    alignItems: 'stretch',
    borderColor: '#CAD8ED',
    borderRadius: radii.xs,
    borderWidth: 1,
    flexDirection: 'row',
    maxWidth: '100%',
    minHeight: 48,
    overflow: 'hidden',
  },
  countryBadge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    minWidth: 48,
  },
  countryStar: {
    color: '#FFD36A',
    fontSize: 12,
    lineHeight: 12,
  },
  countryText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: typography.weights.bold,
  },
  plateText: {
    alignSelf: 'center',
    color: '#102D61',
    flexShrink: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.md,
  },
  activePill: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: radii.xs,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
  },
  activeDot: {
    backgroundColor: colors.success,
    borderRadius: radii.round,
    height: 12,
    width: 12,
  },
  activeText: {
    color: colors.success,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginBottom: spacing.mdSm,
    marginTop: spacing.xl,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  sectionTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  actionsCard: {
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  actionRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 78,
  },
  actionIcon: {
    alignItems: 'center',
    borderColor: '#DDE8F8',
    borderRadius: radii.round,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  actionLabel: {
    color: '#102D61',
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
  divider: {
    backgroundColor: '#E8EEF8',
    height: 1,
  },
  dashboardButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    justifyContent: 'center',
    marginTop: spacing.xl,
    minHeight: 58,
    paddingHorizontal: spacing.md,
    ...shadows.card,
  },
  dashboardButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});
