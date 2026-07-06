import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { onboardingService } from '@/services/onboardingService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationPermission'>;

export function NotificationPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);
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
      await onboardingService.complete();
    } catch {
      Alert.alert(
        'Progression non enregistrée',
        'Vous pouvez continuer, mais cet écran pourra réapparaître au prochain démarrage.',
      );
    } finally {
      navigation.replace('MainTabs', { screen: 'Dashboard' });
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
    <Screen>
      <AppHeader
        subtitle="Cette autorisation est facultative."
        title="Rappels importants"
      />
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons
            color={colors.primary}
            name="notifications-outline"
            size={54}
          />
        </View>
        <Text style={styles.title}>Ne manquez plus une échéance</Text>
        <Text style={styles.description}>
          Wra9i peut vous rappeler localement l’expiration d’un document ou un
          prochain entretien.
        </Text>
      </View>
      <AppCard style={styles.benefits}>
        <Benefit icon="document-text-outline" text="Expiration des documents" />
        <Benefit icon="construct-outline" text="Prochains entretiens" />
        <Benefit icon="phone-portrait-outline" text="Rappels stockés sur cet appareil" />
      </AppCard>
      <AppButton
        loading={requesting}
        onPress={() => void requestPermission()}
        title="Autoriser les notifications"
      />
      <AppButton
        disabled={requesting}
        onPress={() => void continueToApp()}
        title="Plus tard"
        variant="outline"
      />
    </Screen>
  );
}

function Benefit({
  icon,
  text,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  text: string;
}) {
  return (
    <View style={styles.benefit}>
      <Ionicons color={colors.secondary} name={icon} size={22} />
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 96,
    justifyContent: 'center',
    width: 96,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    maxWidth: 360,
    textAlign: 'center',
  },
  benefits: {
    gap: spacing.md,
  },
  benefit: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  benefitText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
  },
});
