import { useFocusEffect, useNavigation, type NavigationProp } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { useCallback, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, MenuRow, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

export function SettingsScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { notifications } = useNotifications();
  const {
    documents,
    settings,
    updateSettings,
    vehicles,
  } = useAppData();

  const [storageModalVisible, setStorageModalVisible] = useState(false);
  const [legalModalVisible, setLegalModalVisible] = useState(false);
  const [notifModalVisible, setNotifModalVisible] = useState(false);

  const canGoBack = navigation.canGoBack();

  const checkPermissions = useCallback(async () => {
    if (Platform.OS === 'web') return;
    if (settings.notificationPermission === 'denied' && settings.notificationsEnabled === false) return;
    try {
      const permission = await Notifications.getPermissionsAsync();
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
    } catch {
      // Ignore permission check errors on unsupported environments
    }
  }, [settings.notificationPermission, settings.notificationsEnabled, updateSettings]);

  useFocusEffect(
    useCallback(() => {
      void checkPermissions();
    }, [checkPermissions]),
  );

  const handleNotificationPress = () => {
    setNotifModalVisible(true);
  };

  const handleRequestWebPermissions = async () => {
    try {
      const req = await Notifications.requestPermissionsAsync();
      if (req.granted) {
        void updateSettings({
          notificationPermission: 'granted',
          notificationsEnabled: true,
        });
        Alert.alert('Succès', 'Les notifications sont maintenant autorisées.');
      } else {
        Alert.alert(
          'Notifications',
          'L’autorisation a été refusée dans le navigateur. Vérifiez les paramètres de votre navigateur.',
        );
      }
    } catch {
      Alert.alert(
        'Information',
        'Sur le navigateur web, les notifications dépendent de votre navigateur (Chrome/Safari).',
      );
    }
    setNotifModalVisible(false);
  };

  const isNotificationActive = settings.notificationPermission === 'granted' && settings.notificationsEnabled !== false;

  const handleToggleNotifications = async () => {
    if (isNotificationActive) {
      if (Platform.OS !== 'web') {
        Alert.alert(
          'Réglages du système',
          'Pour désactiver les notifications de l’application, vous devez accéder aux paramètres de votre téléphone.',
          [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Ouvrir Paramètres',
              onPress: () => {
                void Linking.openSettings();
              },
            },
          ],
        );
      } else {
        await updateSettings({
          notificationPermission: 'denied',
          notificationsEnabled: false,
        });
        Alert.alert('Notifications', 'Les notifications ont été désactivées.');
      }
    } else {
      try {
        if (Platform.OS !== 'web') {
          const req = await Notifications.requestPermissionsAsync();
          if (req.granted) {
            await updateSettings({
              notificationPermission: 'granted',
              notificationsEnabled: true,
            });
            Alert.alert('Succès', 'Les notifications ont été activées avec succès !');
          } else {
            Alert.alert(
              'Autorisation requise',
              'L’autorisation des notifications est désactivée. Veuillez l’activer dans les paramètres de votre téléphone.',
              [
                { text: 'Annuler', style: 'cancel' },
                {
                  text: 'Ouvrir Paramètres',
                  onPress: () => {
                    void Linking.openSettings();
                  },
                },
              ],
            );
          }
        } else {
          await handleRequestWebPermissions();
        }
      } catch {
        if (Platform.OS !== 'web') {
          await Linking.openSettings();
        }
      }
    }
  };

  const notificationStatus = isNotificationActive
    ? 'Autorisées'
    : 'Non autorisées';

  return (
    <Screen hasTabBar={true}>
      {/* ── Top Header Row ── */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Profil</Text>

        <View style={styles.headerRight}>
          <Pressable
            accessibilityLabel="Recherche"
            onPress={() => navigation.navigate('GlobalSearch')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="search-outline" size={20} />
          </Pressable>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('NotificationsList')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="notifications-outline" size={20} />
            {notifications.filter((n) => n.status === 'unread').length > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {notifications.filter((n) => n.status === 'unread').length > 99
                    ? '99+'
                    : notifications.filter((n) => n.status === 'unread').length}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Application</Text>
      <AppCard padding="none" style={styles.groupCard}>
        <MenuRow
          description="Alertes & rappels"
          icon="notifications-outline"
          label="Notifications"
          onPress={() => void handleNotificationPress()}
          value={notificationStatus}
        />
        <Divider />
        <MenuRow
          description="Hors ligne"
          icon="phone-portrait-outline"
          label="Stockage"
          onPress={() => setStorageModalVisible(true)}
          value="Local"
        />
        <Divider />
        <MenuRow
          icon="car-outline"
          label="Véhicules"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
          value={`${vehicles.length}`}
        />
        <Divider />
        <MenuRow
          icon="document-text-outline"
          label="Documents"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
          value={`${documents.length}`}
        />
      </AppCard>

      <Text style={styles.sectionTitle}>Informations et aide</Text>
      <AppCard padding="none" style={styles.groupCard}>
        <MenuRow
          description="Consulter notre plateforme en ligne"
          icon="globe-outline"
          label="Site officiel"
          onPress={() => void Linking.openURL('https://wra9i.site')}
          value="wra9i.site"
        />
        <Divider />
        <MenuRow
          icon="help-circle-outline"
          label="Aide / FAQ"
          onPress={() => navigation.navigate('HelpFAQ')}
        />
        <Divider />
        <MenuRow
          icon="mail-outline"
          label="Contact"
          onPress={() => navigation.navigate('Contact')}
        />
        <Divider />
        <MenuRow
          icon="information-circle-outline"
          label="À propos"
          onPress={() => navigation.navigate('About')}
          value={`Version ${settings.appVersion}`}
        />
        <Divider />
        <MenuRow
          description="CGU & Confidentialité"
          icon="document-lock-outline"
          label="Confidentialité"
          onPress={() => setLegalModalVisible(true)}
          value="Consulter"
        />
      </AppCard>

      <Text style={styles.note}>
        La synchronisation cloud et la sauvegarde en ligne ne font pas partie du MVP.
      </Text>

      {/* ── Notification Modal ────────────────────────────────────────── */}
      <Modal
        animationType="slide"
        transparent
        visible={notifModalVisible}
        onRequestClose={() => setNotifModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconWrap}>
                <Ionicons name="notifications-outline" size={24} color={colors.primary} />
              </View>
              <Text style={styles.modalTitle}>Réglages des Notifications</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <Text style={styles.modalBodyText}>
                Statut des autorisations :{' '}
                <Text style={{ fontWeight: 'bold', color: isNotificationActive ? colors.primary : colors.danger }}>
                  {notificationStatus}
                </Text>
              </Text>

              <AppButton
                onPress={() => void handleToggleNotifications()}
                title={
                  isNotificationActive
                    ? 'Désactiver les notifications'
                    : 'Autoriser les notifications'
                }
                variant={isNotificationActive ? 'outline' : 'primary'}
                style={{ marginVertical: spacing.sm }}
              />

              {/* Threshold section */}
              <Text style={[styles.settingSubTitle, { marginTop: spacing.md }]}>
                Délai d'alerte avant expiration :
              </Text>
              <View style={styles.optionsRow}>
                {[
                  { label: '30 jours', days: 30 },
                  { label: '15 jours', days: 15 },
                  { label: '7 jours', days: 7 },
                ].map((opt) => (
                  <Pressable
                    key={opt.days}
                    onPress={() => void updateSettings({ expiringSoonDays: opt.days })}
                    style={[
                      styles.chipOpt,
                      (settings.expiringSoonDays ?? 30) === opt.days && styles.chipOptActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.chipOptText,
                        (settings.expiringSoonDays ?? 30) === opt.days && styles.chipOptTextActive,
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <View style={{ marginTop: spacing.md }}>
              <AppButton
                onPress={() => setNotifModalVisible(false)}
                title="Enregistrer et Fermer"
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Storage Modal ────────────────────────────────────────────── */}
      <Modal
        animationType="slide"
        transparent
        visible={storageModalVisible}
        onRequestClose={() => setStorageModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconWrap}>
                <Ionicons name="phone-portrait-outline" size={24} color={colors.primary} />
              </View>
              <Text style={styles.modalTitle}>Stockage Local</Text>
            </View>

            <Text style={styles.modalBodyText}>
              Toutes vos données sont stockées de façon sécurisée sur votre appareil via <Text style={{ fontWeight: 'bold' }}>AsyncStorage</Text>.
            </Text>

            <View style={styles.modalStatBox}>
              <View style={styles.modalStatRow}>
                <Text style={styles.modalStatLabel}>Véhicules enregistrés :</Text>
                <Text style={styles.modalStatValue}>{vehicles.length}</Text>
              </View>
              <View style={styles.modalStatRow}>
                <Text style={styles.modalStatLabel}>Documents enregistrés :</Text>
                <Text style={styles.modalStatValue}>{documents.length}</Text>
              </View>
              <View style={styles.modalStatRow}>
                <Text style={styles.modalStatLabel}>Mode de stockage :</Text>
                <Text style={styles.modalStatValue}>100% Hors-ligne</Text>
              </View>
            </View>

            <AppButton
              onPress={() => setStorageModalVisible(false)}
              title="Fermer"
              style={{ marginTop: spacing.md }}
            />
          </View>
        </View>
      </Modal>

      {/* ── Legal Modal ──────────────────────────────────────────────── */}
      <Modal
        animationType="slide"
        transparent
        visible={legalModalVisible}
        onRequestClose={() => setLegalModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { maxHeight: '80%' }]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalIconWrap}>
                <Ionicons name="document-lock-outline" size={24} color={colors.primary} />
              </View>
              <Text style={styles.modalTitle}>Confidentialité & Conditions</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ marginVertical: spacing.sm }}>
              <Text style={styles.legalSectionHeader}>1. Protection des données</Text>
              <Text style={styles.modalBodyText}>
                Wra9i respecte votre vie privée. Aucune donnée personnelle, véhicule ou document n'est envoyé à des serveurs externes. Tout reste stocké exclusivement sur votre appareil.
              </Text>

              <Text style={styles.legalSectionHeader}>2. Utilisation hors-ligne</Text>
              <Text style={styles.modalBodyText}>
                Le service fonctionne intégralement hors-ligne. Vous gardez le contrôle total sur la suppression et la gestion de vos papiers.
              </Text>

              <Text style={styles.legalSectionHeader}>3. Bêta MVP</Text>
              <Text style={styles.modalBodyText}>
                Cette version MVP v1.0.0 est destinée à un usage individuel pour le suivi simple des véhicules et documents.
              </Text>
            </ScrollView>

            <AppButton
              onPress={() => setLegalModalVisible(false)}
              title="J'ai compris"
              style={{ marginTop: spacing.sm }}
            />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  topHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerIconBtn: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    position: 'relative',
    width: 38,
  },
  notifBadge: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 3,
    position: 'absolute',
    right: -3,
    top: -3,
  },
  notifBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  settingSubTitle: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  optionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chipOpt: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  chipOptActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  chipOptText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  chipOptTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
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
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.md,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.lg,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  modalIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    flex: 1,
  },
  modalBodyText: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.xs,
  },
  modalStatBox: {
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.xs,
    marginVertical: spacing.md,
  },
  modalStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
  },
  modalStatValue: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  legalSectionHeader: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.sm,
    marginBottom: 4,
  },
});
