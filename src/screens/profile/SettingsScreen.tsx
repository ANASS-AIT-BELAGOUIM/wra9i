import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useCallback } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, MenuRow, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const {
    documents,
    expenses,
    maintenance,
    settings,
    updateSettings,
    vehicles,
  } = useAppData();

  useFocusEffect(
    useCallback(() => {
      void Notifications.getPermissionsAsync().then((permission) => {
        const notificationPermission = permission.granted
          ? 'granted'
          : permission.canAskAgain
            ? 'denied'
            : 'blocked';
        if (
          settings.notificationPermission !== notificationPermission ||
          settings.notificationsEnabled !== permission.granted
        ) {
          void updateSettings({
            notificationPermission,
            notificationsEnabled: permission.granted,
          });
        }
      });
    }, [
      settings.notificationPermission,
      settings.notificationsEnabled,
      updateSettings,
    ]),
  );

  const notificationStatus =
    settings.notificationPermission === 'granted'
      ? 'Autorisées'
      : settings.notificationPermission === 'blocked'
        ? 'Bloquées'
        : settings.notificationPermission === 'denied'
          ? 'Désactivées'
          : 'À vérifier';

  return (
    <Screen>
      <AppHeader onBack={() => navigation.goBack()} title="Paramètres" />
      <Text style={styles.sectionTitle}>Application</Text>
      <AppCard padding="none">
        <MenuRow
          description="Statut et raccourci vers les réglages de l’appareil"
          icon="notifications-outline"
          label="Notifications"
          onPress={() => void Linking.openSettings()}
          value={notificationStatus}
        />
        <Divider />
        <MenuRow
          description="Données enregistrées uniquement sur cet appareil"
          icon="phone-portrait-outline"
          label="Stockage local"
          value="AsyncStorage"
        />
        <Divider />
        <MenuRow icon="car-outline" label="Véhicules" value={`${vehicles.length}`} />
        <Divider />
        <MenuRow
          icon="document-text-outline"
          label="Documents"
          value={`${documents.length}`}
        />
        <Divider />
        <MenuRow
          icon="construct-outline"
          label="Entretiens"
          value={`${maintenance.length}`}
        />
        <Divider />
        <MenuRow
          icon="wallet-outline"
          label="Dépenses"
          value={`${expenses.length}`}
        />
      </AppCard>

      <Text style={styles.sectionTitle}>Préférences</Text>
      <AppCard padding="none">
        <MenuRow icon="language-outline" label="Langue" value="Français" />
        <Divider />
        <MenuRow icon="sunny-outline" label="Apparence" value="Clair" />
      </AppCard>

      <Text style={styles.sectionTitle}>Informations</Text>
      <AppCard padding="none">
        <MenuRow
          icon="information-circle-outline"
          label="À propos"
          onPress={() => navigation.navigate('About')}
          value={`Version ${settings.appVersion}`}
        />
        <Divider />
        <MenuRow
          icon="mail-outline"
          label="Contact"
          onPress={() => navigation.navigate('Contact')}
        />
        <Divider />
        <MenuRow
          description="Contenu requis avant la bêta"
          icon="document-lock-outline"
          label="Confidentialité et conditions"
          value="À finaliser"
        />
      </AppCard>

      <Text style={styles.note}>
        La synchronisation cloud et la sauvegarde en ligne ne font pas partie du MVP.
      </Text>
    </Screen>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.sm,
  },
  divider: {
    backgroundColor: colors.border,
    height: 1,
    marginLeft: spacing.xxl,
  },
  note: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
    textAlign: 'center',
  },
});
