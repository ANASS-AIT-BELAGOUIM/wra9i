import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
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

type Props = NativeStackScreenProps<RootStackParamList, 'CameraGalleryPermission'>;
type IoniconName = ComponentProps<typeof Ionicons>['name'];

const mediaHero = require('../../assets/images/camera-gallery-permission-hero-v2.png');

const benefits: Array<{
  color: string;
  description: string;
  icon: IoniconName;
  title: string;
}> = [
  {
    color: '#1677FF',
    description: "Capturez vos documents directement avec l'appareil photo.",
    icon: 'camera-outline',
    title: 'Prendre une photo',
  },
  {
    color: '#20C27A',
    description: 'Importez des images ou des fichiers depuis votre galerie.',
    icon: 'images-outline',
    title: 'Choisir dans la galerie',
  },
  {
    color: '#1677FF',
    description: "Nous n'accédons à vos photos que pour ajouter des documents.",
    icon: 'shield-checkmark-outline',
    title: 'Vos données sont protégées',
  },
];

export function CameraGalleryPermissionScreen({ navigation }: Props) {
  const [requesting, setRequesting] = useState(false);
  const { height, width } = useWindowDimensions();
  const compact = height < 760;
  const heroHeight = Math.min(compact ? 185 : 225, width * 0.55);

  const openDashboard = () => {
    void AsyncStorage.setItem('@wra9i:onboarding-complete', 'true').finally(() => {
      navigation.replace('MainTabs', { screen: 'Dashboard' });
    });
  };

  const openSettings = () => {
    void Linking.openSettings().finally(openDashboard);
  };

  const showDeniedMessage = (mustOpenSettings: boolean) => {
    if (mustOpenSettings) {
      Alert.alert(
        'Accès aux médias désactivé',
        "Activez l'appareil photo et la galerie dans les réglages de votre téléphone pour ajouter vos documents.",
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
      "Vous pourrez autoriser l'appareil photo et la galerie plus tard depuis les réglages.",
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
        contentContainerStyle={[
          styles.content,
          compact ? styles.contentCompact : undefined,
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityLabel="Téléphone, appareil photo et cadenas au-dessus d'une voiture"
          accessible
          resizeMode="contain"
          source={mediaHero}
          style={[styles.heroImage, { height: heroHeight }]}
        />

        <View style={styles.copy}>
          <Text style={styles.title}>Prenez ou importez{'\n'}vos documents</Text>
          <Text style={styles.subtitle}>
            Autorisez l'accès à votre appareil photo et à votre galerie pour ajouter
            facilement des documents.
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
            accessibilityLabel="Autoriser l'accès"
            accessibilityRole="button"
            accessibilityState={{ busy: requesting, disabled: requesting }}
            disabled={requesting}
            onPress={requestMediaPermissions}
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
                <Text style={styles.primaryButtonLabel}>Autoriser l'accès</Text>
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
            onPress={openDashboard}
            style={({ pressed }) => [
              styles.laterButton,
              pressed && styles.laterButtonPressed,
              requesting && styles.disabled,
            ]}
          >
            <Text style={styles.laterLabel}>Plus tard</Text>
          </Pressable>

          <View accessibilityLabel="Étape 2 sur 2" style={styles.pagination}>
            <View style={styles.pageDot} />
            <View style={[styles.pageDot, styles.pageDotActive]} />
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
    lineHeight: 35,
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
    fontSize: typography.sizes.subtitle,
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
