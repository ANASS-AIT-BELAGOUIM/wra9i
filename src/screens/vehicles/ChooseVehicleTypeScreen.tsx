import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

type TypeOption = {
  description: string;
  image: ImageSourcePropType;
  type: VehicleType;
};

const TYPE_OPTIONS: TypeOption[] = [
  {
    description: 'Véhicule particulier ou personnel',
    image: require('../../assets/images/vehicle-type-car-3d-v1.png'),
    type: 'Voiture',
  },
  {
    description: 'Véhicule de transport de personnes',
    image: require('../../assets/images/vehicle-type-taxi-3d-v1.png'),
    type: 'Taxi',
  },
  {
    description: 'Transport de marchandises',
    image: require('../../assets/images/vehicle-type-truck-3d-v1.png'),
    type: 'Camion',
  },
  {
    description: 'Moto, scooter ou deux-roues',
    image: require('../../assets/images/vehicle-type-moto-3d-v1.png'),
    type: 'Moto',
  },
];

export function ChooseVehicleTypeScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const close = () => navigation.navigate('MainTabs', { screen: 'Dashboard' });

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton accessibilityLabel="Retour" icon="arrow-back" onPress={close} />
        <Text style={styles.headerTitle}>Ajouter un véhicule</Text>
        <HeaderButton accessibilityLabel="Fermer" icon="close" onPress={close} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={styles.title}>Choisir le type de véhicule</Text>
          <Text style={styles.description}>
            Sélectionnez le type de votre véhicule pour continuer.
          </Text>
        </View>

        <View style={styles.options}>
          {TYPE_OPTIONS.map((option) => (
            <Pressable
              accessibilityLabel={`${option.type}. ${option.description}`}
              accessibilityRole="button"
              key={option.type}
              onPress={() =>
                navigation.navigate('AddVehicle', { vehicleType: option.type })
              }
              style={({ pressed }) => [styles.typeCard, pressed && styles.pressed]}
            >
              <View style={styles.typeVisual}>
                <Image
                  accessibilityIgnoresInvertColors
                  resizeMode="contain"
                  source={option.image}
                  style={styles.typeImage}
                />
              </View>
              <View style={styles.typeCopy}>
                <Text style={styles.typeTitle}>{option.type}</Text>
                <Text style={styles.typeDescription}>{option.description}</Text>
              </View>
              <View style={styles.chevron}>
                <Ionicons color={colors.text} name="chevron-forward" size={27} />
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons color={colors.primary} name="shield-checkmark-outline" size={29} />
          </View>
          <Text style={styles.tipText}>
            Les informations demandées à l'étape suivante seront adaptées au type choisi.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HeaderButton({
  accessibilityLabel,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  icon: IoniconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={28} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EEF3FA',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    textAlign: 'center',
  },
  content: {
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
  },
  intro: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    paddingTop: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.title,
  },
  description: {
    color: '#7187A8',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  options: {
    gap: spacing.md,
  },
  typeCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 142,
    padding: spacing.md,
    ...shadows.soft,
  },
  typeVisual: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 106,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 142,
  },
  typeImage: {
    height: '100%',
    width: '100%',
  },
  typeCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  typeTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  typeDescription: {
    color: '#7187A8',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  chevron: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.round,
    borderWidth: 1,
    height: 50,
    justifyContent: 'center',
    width: 50,
    ...shadows.soft,
  },
  tipCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
    padding: spacing.md,
    ...shadows.soft,
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  tipText: {
    color: '#506A91',
    flex: 1,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
    fontWeight: typography.weights.medium,
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.99 }],
  },
});
