import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Platform, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { onboardingService } from '@/services/onboardingService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraGalleryPermission'>;

export function CameraGalleryPermissionScreen({ navigation, route }: Props) {
  const [requesting, setRequesting] = useState(false);
  const { loading: appDataLoading, updateSettings } = useAppData();
  const returnToForm = route.params?.returnToForm ?? false;

  const finishAndGoToApp = async (permission: 'granted' | 'denied') => {
    try {
      if (!appDataLoading) {
        await updateSettings({ cameraPermission: permission });
      }
    } catch {
      // ignore
    } finally {
      if (returnToForm) {
        // Coming from document form — just go back
        navigation.goBack();
      } else {
        await onboardingService.complete();
        navigation.replace('MainTabs');
      }
    }
  };

  const handleAuthorize = async () => {
    if (requesting) return;
    setRequesting(true);
    try {
      if (Platform.OS !== 'web') {
        const cameraResult = await ImagePicker.requestCameraPermissionsAsync();
        const libraryResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        const isGranted = cameraResult.granted || libraryResult.granted;
        await finishAndGoToApp(isGranted ? 'granted' : 'denied');
      } else {
        await finishAndGoToApp('granted');
      }
    } catch {
      await finishAndGoToApp('denied');
    } finally {
      setRequesting(false);
    }
  };

  const handleSkip = async () => {
    await finishAndGoToApp('denied');
  };

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        subtitle="Cette autorisation est requise pour ajouter des documents."
        title="Accès Caméra & Galerie"
        align="center"
      />
      
      <View style={styles.hero}>
        <Image
          source={require('@/assets/images/camera-gallery-permission-hero.png')}
          style={styles.heroImage}
          resizeMode="contain"
        />
        <Text style={styles.title}>Ajoutez vos documents facilement</Text>
        <Text style={styles.description}>
          Autorisez l'accès pour scanner vos papiers ou les importer depuis votre galerie.
        </Text>
      </View>
      
      <AppCard style={styles.benefits} padding="large">
        <Benefit icon="camera-outline" text="Prendre des photos de vos documents" />
        <Benefit icon="image-outline" text="Importer depuis la galerie" />
        <Benefit icon="lock-closed-outline" text="Vos données restent locales" />
      </AppCard>
      
      <View style={styles.actions}>
        <AppButton
          loading={requesting}
          onPress={() => void handleAuthorize()}
          title="Autoriser"
        />
        <AppButton
          disabled={requesting}
          onPress={() => void handleSkip()}
          title="Ne pas autoriser"
          variant="outline"
        />
      </View>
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
    marginTop: spacing.xl,
  },
});
