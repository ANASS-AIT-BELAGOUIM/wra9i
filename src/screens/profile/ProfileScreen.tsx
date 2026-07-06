import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, MenuRow, Screen } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const { vehicles } = useVehicle();

  return (
    <Screen>
      <AppHeader onBack={() => navigation.goBack()} title="Profil" />
      <AppCard style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons color={colors.primary} name="person-outline" size={34} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.name}>Profil local</Text>
          <Text style={styles.description}>
            Aucune connexion requise. Vos données restent sur cet appareil.
          </Text>
        </View>
      </AppCard>
      <AppCard padding="none">
        <MenuRow
          description={`${vehicles.length} véhicule${vehicles.length > 1 ? 's' : ''} enregistré${vehicles.length > 1 ? 's' : ''}`}
          icon="car-outline"
          label="Mes véhicules"
          onPress={() =>
            navigation.navigate('MainTabs', { screen: 'Vehicles' })
          }
        />
        <View style={styles.divider} />
        <MenuRow
          icon="settings-outline"
          label="Paramètres"
          onPress={() => navigation.navigate('Settings')}
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  divider: {
    backgroundColor: colors.border,
    height: 1,
    marginLeft: 76,
  },
});
