import { useState } from 'react';
import {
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
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';

import { AppButton, AppCard, AppHeader } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;

const notificationIllustration = require('../../assets/images/Notification Permission.png');

const benefits = [
  'Documents avant leur expiration',
  'Entretiens avant leur échéance',
  'Dates importantes liées à vos véhicules',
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
        'Impossible de demander l’autorisation maintenant. Vous pourrez réessayer plus tard.',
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
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.iconContainer}>
            <Image
              accessibilityLabel="Illustration des notifications"
              resizeMode="contain"
              source={notificationIllustration}
              style={styles.iconImage}
            />
          </View>

          <AppHeader
            containerStyle={styles.header}
            eyebrow="Une dernière étape"
            subtitle="Wra9i vous préviendra avant l’expiration de vos documents, vos entretiens et les dates importantes de vos véhicules."
            title="Ne manquez aucune échéance"
          />
        </View>

        <AppCard padding="medium" style={styles.benefitsCard} variant="flat">
          {benefits.map((benefit) => (
            <View key={benefit} style={styles.benefitRow}>
              <View style={styles.check}>
                <Text style={styles.checkLabel}>✓</Text>
              </View>
              <Text style={styles.benefitText}>{benefit}</Text>
            </View>
          ))}
        </AppCard>

        <View style={styles.actions}>
          <AppButton
            loading={requesting}
            onPress={requestNotificationPermission}
            size="large"
            title="Activer les notifications"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: requesting }}
            disabled={requesting}
            hitSlop={8}
            onPress={openMediaPermission}
            style={({ pressed }) => [
              styles.laterButton,
              pressed && styles.pressed,
              requesting && styles.disabled,
            ]}
          >
            <Text style={styles.laterLabel}>Plus tard</Text>
          </Pressable>
          <Text style={styles.note}>
            Vous pourrez modifier ce choix plus tard dans les réglages de votre téléphone.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  hero: {
    alignItems: 'stretch',
    gap: spacing.xl,
  },
  iconContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    height: 220,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  iconImage: {
    backgroundColor: colors.white,
    height: '100%',
    width: '100%',
  },
  header: {
    alignSelf: 'stretch',
  },
  benefitsCard: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
  benefitRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  check: {
    alignItems: 'center',
    backgroundColor: colors.secondarySoft,
    borderRadius: radii.round,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  checkLabel: {
    color: colors.secondary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  benefitText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
  },
  actions: {
    gap: spacing.mdSm,
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
  laterButton: {
    alignItems: 'center',
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: spacing.lg,
  },
  laterLabel: {
    color: colors.primary,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.45,
  },
  note: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    paddingHorizontal: spacing.md,
    textAlign: 'center',
  },
});
