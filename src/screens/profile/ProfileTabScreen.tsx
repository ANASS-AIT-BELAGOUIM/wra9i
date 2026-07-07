import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, LogoutModal, MenuRow, Screen } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

/**
 * Tab-level Profile screen.
 * Used as a bottom-tab screen without requiring NativeStackScreenProps.
 */
export function ProfileTabScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { vehicles } = useVehicle();
  const [logoutVisible, setLogoutVisible] = useState(false);

  return (
    <Screen>
      <AppHeader title="Profil" />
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
          icon="person-outline"
          label="Modifier le profil"
          onPress={() => navigation.navigate('EditProfile')}
        />
        <View style={styles.divider} />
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
        <View style={styles.divider} />
        <MenuRow
          icon="help-circle-outline"
          label="Aide / FAQ"
          onPress={() => navigation.navigate('HelpFAQ')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="chatbubble-ellipses-outline"
          label="Contact"
          onPress={() => navigation.navigate('Contact')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="information-circle-outline"
          label="À propos"
          onPress={() => navigation.navigate('About')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="log-out-outline"
          label="Déconnexion"
          onPress={() => setLogoutVisible(true)}
          isDanger
        />
      </AppCard>

      <LogoutModal
        onCancel={() => setLogoutVisible(false)}
        onConfirm={() => {
          setLogoutVisible(false);
          // In MVP, logout just resets the session. We navigate to Splash or Onboarding.
          // Since there is no auth, it's just a UI placeholder that navigates back.
          navigation.reset({
            index: 0,
            routes: [{ name: 'Splash' }],
          });
        }}
        visible={logoutVisible}
      />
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
