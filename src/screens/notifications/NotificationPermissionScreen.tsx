import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import type { ComponentProps } from 'react';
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
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;
type IoniconName = ComponentProps<typeof Ionicons>['name'];

const notificationHero = require('../../assets/images/notification-permission-hero-v2.png');

const benefits: Array<{
  color: string;
  description: string;
  icon: IoniconName;
  title: string;
}> = [
  {
    color: '#20C27A',
    description: "Recevez des alertes avant l'expiration de vos documents.",
    icon: 'notifications-outline',
    title: 'Rappels à temps',
  },
  {
    color: '#1677FF',
    description: 'Ne manquez aucun entretien ou visite technique.',
    icon: 'calendar-clear-outline',
    title: 'Entretiens et visites',
  },
  {
    color: '#20C27A',
    description: "Soyez serein, Wra9i s'occupe de vous avertir.",
    icon: 'shield-checkmark-outline',
    title: 'Plus de tranquillité',
  },
];

export function NotificationPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);
  const { height, width } = useWindowDimensions();
  const compact = height < 760;
  const heroHeight = Math.min(compact ? 185 : 225, width * 0.55);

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
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        bounces={false}
        contentContainerStyle={[
          styles.content,
          compact ? styles.contentCompact : undefined,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityLabel="Cloche de notification au-dessus d'une voiture en ville"
          accessible
          resizeMode="contain"
          source={notificationHero}
          style={[styles.heroImage, { height: heroHeight }]}
        />

        <View style={styles.copy}>
          <Text style={styles.title}>Restez toujours informé</Text>
          <Text style={styles.subtitle}>
            Activez les notifications pour recevoir des rappels importants et ne manquer
            aucune échéance.
          </Text>
        </View>

        <View style={styles.benefitsCard}>
          {benefits.map((benefit, index) => (
            <View key={benefit.title}>
              <View style={styles.benefitRow}>
                <View style={styles.benefitIcon}>
                  <Ionicons color={benefit.color} name={benefit.icon} size={28} />
                </View>
                <View style={styles.benefitCopy}>
                  <Text style={styles.benefitTitle}>{benefit.title}</Text>
                  <Text style={styles.benefitDescription}>{benefit.description}</Text>
                </View>
              </View>
              {index < benefits.length - 1 ? <View style={styles.divider} /> : null}
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityLabel="Autoriser les notifications"
            accessibilityRole="button"
            accessibilityState={{ busy: requesting, disabled: requesting }}
            disabled={requesting}
            onPress={requestNotificationPermission}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && !requesting && styles.primaryButtonPressed,
              requesting && styles.disabled,
            ]}
          >
            {requesting ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <>
                <Text style={styles.primaryButtonLabel}>Autoriser les notifications</Text>
                <Ionicons
                  color={colors.white}
                  name="arrow-forward-outline"
                  size={27}
                  style={styles.buttonArrow}
                />
              </>
            )}
          </Pressable>

          <Pressable
            accessibilityLabel="Plus tard"
            accessibilityRole="button"
            accessibilityState={{ disabled: requesting }}
            disabled={requesting}
            hitSlop={8}
            onPress={openMediaPermission}
            style={({ pressed }) => [
              styles.laterButton,
              pressed && styles.laterButtonPressed,
              requesting && styles.disabled,
            ]}
          >
            <Text style={styles.laterLabel}>Plus tard</Text>
          </Pressable>

          <View accessibilityLabel="Étape 1 sur 2" style={styles.pagination}>
            <View style={[styles.pageDot, styles.pageDotActive]} />
            <View style={styles.pageDot} />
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
  content: {
    flexGrow: 1,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  contentCompact: {
    paddingTop: spacing.xs,
  },
  heroImage: {
    alignSelf: 'center',
    marginHorizontal: -spacing.lg,
    width: '116%',
  },
  copy: {
    alignItems: 'center',
    gap: spacing.mdSm,
    marginTop: spacing.sm,
  },
  title: {
    color: '#092F59',
    fontSize: 29,
    fontWeight: typography.weights.bold,
    letterSpacing: -0.6,
    lineHeight: 36,
    textAlign: 'center',
  },
  subtitle: {
    color: '#607A9D',
    fontSize: typography.sizes.body,
    lineHeight: 23,
    maxWidth: 520,
    textAlign: 'center',
  },
  benefitsCard: {
    backgroundColor: colors.white,
    borderColor: '#EBF1F8',
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  benefitRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 76,
    paddingVertical: spacing.sm,
  },
  benefitIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EDF2F8',
    borderRadius: radii.sm,
    borderWidth: 1,
    height: 52,
    justifyContent: 'center',
    width: 52,
    ...shadows.soft,
  },
  benefitCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  benefitTitle: {
    color: '#092F59',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  benefitDescription: {
    color: '#607A9D',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  divider: {
    backgroundColor: '#EDF2F8',
    height: 1,
    marginLeft: 68,
  },
  actions: {
    gap: spacing.sm,
    marginTop: 'auto',
    paddingTop: spacing.lg,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#096BEE',
    borderRadius: radii.sm,
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    position: 'relative',
    ...shadows.card,
  },
  primaryButtonPressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
  primaryButtonLabel: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  buttonArrow: {
    position: 'absolute',
    right: spacing.lg,
  },
  laterButton: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: radii.round,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: spacing.lg,
  },
  laterButtonPressed: {
    opacity: 0.6,
  },
  laterLabel: {
    color: '#607A9D',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  pagination: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    paddingTop: spacing.sm,
  },
  pageDot: {
    backgroundColor: '#DCE5F3',
    borderRadius: radii.round,
    height: 9,
    width: 9,
  },
  pageDotActive: {
    backgroundColor: colors.primary,
  },
  disabled: {
    opacity: 0.55,
  },
});
