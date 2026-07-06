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
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Profil"
        align="center"
      />
      <AppCard style={styles.profileCard} padding="large">
        <View style={styles.avatar}>
          <Ionicons color={colors.primary} name="person" size={28} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.name}>Utilisateur local</Text>
          <Text style={styles.description}>
            Aucune connexion requise. Vos données restent stockées sur cet appareil.
          </Text>
        </View>
      </AppCard>
      
      <AppCard padding="none" style={styles.menuCard}>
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
    borderRadius: radii.card,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  menuCard: {
    overflow: 'hidden',
  },
  divider: {
    backgroundColor: 'rgba(13, 43, 69, 0.05)',
    height: 1.5,
    marginLeft: 68,
  },
});
