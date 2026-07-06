import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const notificationHero = require('../../assets/images/notification-permission-hero-v2.png');

const benefits: Array<{
  color: string;
  bg: string;
  icon: IoniconName;
  title: string;
  description: string;
}> = [
  {
    color: '#8154FF',
    bg: '#F4F0FF',
    icon: 'notifications-outline',
    title: 'Rappels à temps',
    description: "Recevez des alertes pour vos échéances d'assurance, contrôle technique et plus.",
  },
  {
    color: colors.success,
    bg: colors.successSoft,
    icon: 'calendar-outline',
    title: 'Suivi simplifié',
    description: 'Soyez notifié de vos dépenses, paiements et entretiens.',
  },
  {
    color: '#F28C00',
    bg: colors.warningSoft,
    icon: 'warning-outline',
    title: 'Alertes importantes',
    description: "Soyez averti en cas de problème ou d'anomalie détectée.",
  },
  {
    color: colors.primary,
    bg: colors.primarySoft,
    icon: 'bar-chart-outline',
    title: 'Informations utiles',
    description: 'Recevez des conseils et des informations personnalisées.',
  },
];

export function NotificationPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);

  const openMediaPermission = () => {
    navigation.replace('CameraGalleryPermission');
  };

  const openSettings = () => {
    void Linking.openSettings().finally(openMediaPermission);
  };

  const showDeniedMessage = (canAskAgain: boolean) => {
    if (!canAskAgain) {
      Alert.alert(
        'Notifications désactivées',
        'Activez les notifications dans les réglages de votre téléphone pour recevoir les rappels Wra9i.',
        [
          { text: 'Plus tard', style: 'cancel', onPress: openMediaPermission },
          { text: 'Ouvrir les réglages', onPress: openSettings },
        ],
        { cancelable: false },
      );
      return;
    }

    Alert.alert(
      'Notifications non autorisées',
      'Vous pourrez les activer plus tard depuis les réglages de votre téléphone.',
      [{ text: 'Continuer', onPress: openMediaPermission }],
      { cancelable: false },
    );
  };

  const requestNotificationPermission = async () => {
    if (requesting) {
      return;
    }

    if (Platform.OS === 'web') {
      openMediaPermission();
      return;
    }

    setRequesting(true);

    try {
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('wra9i-reminders', {
          importance: Notifications.AndroidImportance.HIGH,
          name: 'Rappels Wra9i',
        });
      }

      const currentPermission = await Notifications.getPermissionsAsync();
      const permission = currentPermission.granted
        ? currentPermission
        : await Notifications.requestPermissionsAsync({
            ios: {
              allowAlert: true,
              allowBadge: true,
              allowSound: true,
            },
          });

      if (permission.granted) {
        openMediaPermission();
      } else {
        showDeniedMessage(permission.canAskAgain);
      }
    } catch {
      Alert.alert(
        'Autorisation indisponible',
        "Impossible de demander l'autorisation maintenant. Vous pourrez réessayer plus tard.",
        [{ text: 'Continuer', onPress: openMediaPermission }],
        { cancelable: false },
      );
    } finally {
      setRequesting(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.text} name="arrow-back-outline" size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 48 }} />
      </View>

      <ScrollView
        bounces={false}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityLabel="Illustration notifications"
          accessible
          resizeMode="contain"
          source={notificationHero}
          style={styles.heroImage}
        />

        <View style={styles.copy}>
          <Text style={styles.title}>Restez informé !</Text>
          <Text style={styles.subtitle}>
            Activez les notifications pour ne rien manquer des rappels importants concernant votre véhicule et vos dépenses.
          </Text>
        </View>

        <View style={styles.benefitsContainer}>
          {benefits.map((benefit) => (
            <View key={benefit.title} style={styles.benefitRow}>
              <View style={[styles.benefitIconBox, { backgroundColor: benefit.bg }]}>
                <Ionicons color={benefit.color} name={benefit.icon} size={24} />
              </View>
              <View style={styles.benefitCopy}>
                <Text style={styles.benefitTitle}>{benefit.title}</Text>
                <Text style={styles.benefitDescription}>{benefit.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actionsContainer}>
          <AppButton
            loading={requesting}
            onPress={requestNotificationPermission}
            title="Autoriser les notifications"
            leftIcon={<Ionicons color={colors.white} name="notifications-outline" size={20} />}
          />
          <AppButton
            disabled={requesting}
            onPress={openMediaPermission}
            style={styles.laterBtn}
            title="Plus tard"
            variant="outline"
          />

          <View style={styles.footerNote}>
            <Ionicons color="#607A9D" name="lock-closed-outline" size={16} />
            <Text style={styles.footerNoteText}>
              Vos données sont 100% sécurisées et privées.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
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
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...shadows.soft,
  },
  headerTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    alignItems: 'center',
  },
  heroImage: {
    aspectRatio: 1824 / 864,
    maxWidth: 420,
    width: '100%',
  },
  copy: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  title: {
    color: '#0B2B5A',
    fontSize: 26,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: '#5874A3',
    fontSize: typography.sizes.body,
    lineHeight: 22,
    textAlign: 'center',
  },
  benefitsContainer: {
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.lg,
    width: '100%',
    ...shadows.soft,
    marginBottom: spacing.xxl,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  benefitIconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    borderRadius: radii.round,
  },
  benefitCopy: {
    flex: 1,
    gap: 4,
  },
  benefitTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  benefitDescription: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  actionsContainer: {
    width: '100%',
    gap: spacing.sm,
    marginTop: 'auto',
  },
  laterBtn: {
    borderColor: '#E8EFF8',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  footerNoteText: {
    color: '#607A9D',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
});
