import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import { Alert, Image, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;

export function NotificationPermissionScreen({ navigation, route }: Props) {
  const [requesting, setRequesting] = useState(false);
  const [step, setStep] = useState<0 | 2>(0);
  const {
    loading: appDataLoading,
    updateSettings,
  } = useAppData();

  const continueToApp = async (
    permission: 'unknown' | 'granted' | 'denied' | 'blocked' = 'unknown',
  ) => {
    try {
      if (!appDataLoading) {
        await updateSettings({
          notificationPermission: permission,
          notificationsEnabled: permission === 'granted',
        });
      }
    } catch {
      Alert.alert(
        'Erreur',
        'Une erreur est survenue lors de la sauvegarde.',
      );
    } finally {
      if (route.params?.redirectTo === 'AddDocument') {
        navigation.replace('AddDocument', route.params.vehicleId ? { vehicleId: route.params.vehicleId } : undefined);
      } else {
        navigation.navigate('CameraGalleryPermission');
      }
    }
  };

  const requestPermission = async () => {
    if (requesting) return;
    setRequesting(true);
    try {
      if (Platform.OS === 'web') {
        await continueToApp();
        return;
      }
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('wra9i-reminders', {
          importance: Notifications.AndroidImportance.HIGH,
          name: 'Rappels Wra9i',
        });
      }
      const current = await Notifications.getPermissionsAsync();
      const result = current.granted
        ? current
        : await Notifications.requestPermissionsAsync();
      if (!result.granted) {
        Alert.alert(
          'Notifications désactivées',
          'Vous pourrez les activer plus tard dans les paramètres. Wra9i reste entièrement utilisable.',
        );
      }
      await continueToApp(
        result.granted ? 'granted' : result.canAskAgain ? 'denied' : 'blocked',
      );
    } catch {
      Alert.alert(
        'Autorisation indisponible',
        'Wra9i continuera sans notifications. Vous pourrez réessayer plus tard.',
      );
      await continueToApp('unknown');
    } finally {
      setRequesting(false);
    }
  };

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        subtitle="Cette autorisation est facultative."
        title="Rappels importants"
        align="center"
      />
      
      {step === 0 ? (
        <>
          <View style={styles.hero}>
            <Image
              source={require('@/assets/images/notification_permission_hero_v1.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
            <Text style={styles.title}>Ne manquez plus une échéance</Text>
            <Text style={styles.description}>
              Wra9i peut vous rappeler localement l’expiration d’un document ou un
              prochain entretien.
            </Text>
          </View>
          <AppCard style={styles.benefits} padding="large">
            <Benefit icon="document-text-outline" text="Expiration des documents" />
            <Benefit icon="construct-outline" text="Prochains entretiens" />
            <Benefit icon="phone-portrait-outline" text="Rappels stockés sur cet appareil" />
          </AppCard>
          
          <View style={styles.actions}>
            <AppButton
              loading={requesting}
              onPress={() => void requestPermission()}
              title="Autoriser"
            />
            <AppButton
              disabled={requesting}
              onPress={() => void continueToApp('denied')}
              title="Ne pas autoriser"
              variant="outline"
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.hero}>
            <Image
              source={require('@/assets/images/notification_permission_hero_v2.png')}
              style={styles.heroImage}
              resizeMode="contain"
            />
            <Text style={styles.title}>Autoriser les notifications</Text>
            <Text style={styles.description}>
              Pour recevoir des rappels, veuillez accepter la demande d'autorisation qui va s'afficher.
            </Text>
          </View>
          
          <View style={styles.actions}>
            <AppButton
              loading={requesting}
              onPress={() => void requestPermission()}
              title="Autoriser"
            />
            <AppButton
              disabled={requesting}
              onPress={() => void continueToApp()}
              title="Ne pas autoriser"
              variant="outline"
            />
          </View>
        </>
      )}
    </Screen>
  );
}

// Keep Benefit clean and premium
function Benefit({
  icon,
  text,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  text: string;
}) {
  return (
    <View style={styles.benefit}>
      <View style={styles.benefitIconContainer}>
        <Ionicons color={colors.secondary} name={icon} size={20} />
      </View>
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  heroImage: {
    height: 180,
    width: '100%',
    marginBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 340,
    textAlign: 'center',
  },
  benefits: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  benefit: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  benefitIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondarySoft,
    height: 38,
    width: 38,
    borderRadius: radii.round,
  },
  benefitText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
