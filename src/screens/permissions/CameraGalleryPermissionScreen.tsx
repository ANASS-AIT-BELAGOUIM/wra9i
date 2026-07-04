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
import * as ImagePicker from 'expo-image-picker';

import { AppButton, AppCard, AppHeader } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraGalleryPermission'>;

const mediaIllustration = require('../../assets/images/Camera _Gallery Permission.png');

const benefits = [
  'Scanner un document',
  'Ajouter une photo depuis la galerie',
  'Importer un justificatif',
];

export function CameraGalleryPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);

  const openDashboard = () => {
    navigation.replace('MainTabs', { screen: 'Dashboard' });
  };

  const openSettings = () => {
    void Linking.openSettings().finally(openDashboard);
  };

  const showDeniedMessage = (mustOpenSettings: boolean) => {
    if (mustOpenSettings) {
      Alert.alert(
        'Accès aux médias désactivé',
        'Activez l’appareil photo et la galerie dans les réglages de votre téléphone pour ajouter vos documents.',
        [
          { text: 'Plus tard', style: 'cancel', onPress: openDashboard },
          { text: 'Ouvrir les réglages', onPress: openSettings },
        ],
        { cancelable: false },
      );
      return;
    }

    Alert.alert(
      'Accès non autorisé',
      'Vous pourrez autoriser l’appareil photo et la galerie plus tard depuis les réglages.',
      [{ text: 'Continuer', onPress: openDashboard }],
      { cancelable: false },
    );
  };

  const requestMediaPermissions = async () => {
    if (requesting) {
      return;
    }

    if (Platform.OS === 'web') {
      openDashboard();
      return;
    }

    setRequesting(true);

    try {
      const currentCameraPermission = await ImagePicker.getCameraPermissionsAsync();
      const cameraPermission = currentCameraPermission.granted
        ? currentCameraPermission
        : await ImagePicker.requestCameraPermissionsAsync();

      const currentGalleryPermission = await ImagePicker.getMediaLibraryPermissionsAsync();
      const galleryPermission = currentGalleryPermission.granted
        ? currentGalleryPermission
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (cameraPermission.granted && galleryPermission.granted) {
        openDashboard();
      } else {
        const mustOpenSettings =
          (!cameraPermission.granted && !cameraPermission.canAskAgain) ||
          (!galleryPermission.granted && !galleryPermission.canAskAgain);

        showDeniedMessage(mustOpenSettings);
      }
    } catch {
      Alert.alert(
        'Autorisations indisponibles',
        'Impossible de demander les autorisations maintenant. Vous pourrez réessayer plus tard.',
        [{ text: 'Continuer', onPress: openDashboard }],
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
              accessibilityLabel="Illustration de la caméra et de la galerie"
              resizeMode="contain"
              source={mediaIllustration}
              style={styles.iconImage}
            />
          </View>

          <AppHeader
            containerStyle={styles.header}
            subtitle="Ajoutez facilement vos documents"
            title="Autorisation média"
          />

          <Text style={styles.explanation}>
            Wra9i aura besoin plus tard d’accéder à votre appareil photo et à votre galerie pour
            scanner ou importer les documents de vos véhicules.
          </Text>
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
            onPress={requestMediaPermissions}
            size="large"
            title="Autoriser l’accès"
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: requesting }}
            disabled={requesting}
            hitSlop={8}
            onPress={openDashboard}
            style={({ pressed }) => [
              styles.laterButton,
              pressed && styles.pressed,
              requesting && styles.disabled,
            ]}
          >
            <Text style={styles.laterLabel}>Plus tard</Text>
          </Pressable>
          <Text style={styles.note}>
            Vous pourrez modifier ces autorisations plus tard dans les réglages.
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
    gap: spacing.lg,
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
  explanation: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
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
