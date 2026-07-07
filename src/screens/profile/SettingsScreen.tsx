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
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Paramètres"
        align="center"
      />
      
      <Text style={styles.sectionTitle}>Application</Text>
      <AppCard padding="none" style={styles.groupCard}>
        <MenuRow
          description="Statut des alertes et raccourci système"
          icon="notifications-outline"
          label="Notifications"
          onPress={() => void Linking.openSettings()}
          value={notificationStatus}
        />
        <Divider />
        <MenuRow
          description="Données stockées hors ligne"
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
      <AppCard padding="none" style={styles.groupCard}>
        <MenuRow icon="language-outline" label="Langue" value="Français" />
        <Divider />
        <MenuRow icon="sunny-outline" label="Apparence" value="Clair" />
      </AppCard>

      <Text style={styles.sectionTitle}>Informations</Text>
      <AppCard padding="none" style={styles.groupCard}>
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
          description="Contenu légal requis avant la bêta"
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
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    paddingLeft: spacing.xs,
  },
  groupCard: {
    overflow: 'hidden',
  },
  divider: {
    backgroundColor: 'rgba(13, 43, 69, 0.05)',
    height: 1.5,
    marginLeft: 68,
  },
  note: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    textAlign: 'center',
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
});
