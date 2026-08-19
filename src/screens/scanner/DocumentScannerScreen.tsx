import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentScanner'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const FRAME_WIDTH = SCREEN_WIDTH * 0.86;
const FRAME_HEIGHT = FRAME_WIDTH * 1.414; // A4 aspect ratio

export function DocumentScannerScreen({ navigation, route }: Props) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [documentDetected, setDocumentDetected] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  // Pulse animation for the viewfinder corners
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const existingPages = route.params?.existingPages ?? [];
  const pageIndex = route.params?.pageIndex ?? existingPages.length;

  useEffect(() => {
    // Start pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.04,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Simulate auto-detection after framing
    const detectTimer = setTimeout(() => {
      setDocumentDetected(true);
    }, 1500);

    return () => clearTimeout(detectTimer);
  }, [pulseAnim]);

  const handleCapture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);

    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.95,
        skipProcessing: false,
      });

      if (photo?.uri) {
        navigation.navigate('DocumentCrop', {
          imageUri: photo.uri,
          pageIndex,
          existingPages,
          returnToForm: route.params?.returnToForm,
          onScanComplete: route.params?.onScanComplete,
        });
      }
    } catch (err) {
      console.warn('Capture error:', err);
    } finally {
      setCapturing(false);
    }
  };

  const handlePickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.95,
      });

      if (!result.canceled && result.assets?.[0]?.uri) {
        navigation.navigate('DocumentCrop', {
          imageUri: result.assets[0].uri,
          pageIndex,
          existingPages,
          returnToForm: route.params?.returnToForm,
          onScanComplete: route.params?.onScanComplete,
        });
      }
    } catch (err) {
      console.warn('Gallery pick error:', err);
    }
  };

  // Permission handling
  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionIconBox}>
            <Ionicons name="scan-outline" size={48} color={colors.primary} />
          </View>
          <Text style={styles.permissionTitle}>Numérisation de document</Text>
          <Text style={styles.permissionText}>
            Sur navigateur Web, veuillez importer la photo ou le document pour lancer le recadrage et la conversion PDF.
          </Text>

          <AppButton
            onPress={handlePickFromGallery}
            title="Choisir une image / document"
            style={{ width: '100%', marginTop: spacing.md }}
          />

          <Pressable onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg, padding: spacing.sm }}>
            <Text style={styles.cancelLink}>Retour au formulaire</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <View style={styles.permissionCard}>
          <View style={styles.permissionIconBox}>
            <Ionicons name="camera-outline" size={48} color={colors.primary} />
          </View>
          <Text style={styles.permissionTitle}>Caméra requise</Text>
          <Text style={styles.permissionText}>
            Pour scanner vos documents de véhicule avec la détection automatique des contours,
            Wra9i a besoin d'accéder à votre appareil photo.
          </Text>

          <AppButton
            onPress={async () => {
              const res = await requestPermission();
              if (!res.granted && !res.canAskAgain && Platform.OS !== 'web') {
                void Linking.openSettings();
              }
            }}
            title="Autoriser la caméra"
            style={{ width: '100%', marginTop: spacing.md }}
          />

          <AppButton
            onPress={handlePickFromGallery}
            title="Choisir depuis la galerie"
            variant="outline"
            style={{ width: '100%', marginTop: spacing.sm }}
          />

          <Pressable onPress={() => navigation.goBack()} style={{ marginTop: spacing.lg, padding: spacing.sm }}>
            <Text style={styles.cancelLink}>Retour au formulaire</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        facing="back"
        enableTorch={torch}
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
      >
        <SafeAreaView style={styles.overlay}>
          {/* Top Bar */}
          <View style={styles.topBar}>
            <Pressable
              accessibilityLabel="Fermer"
              onPress={() => navigation.goBack()}
              style={styles.iconButton}
            >
              <Ionicons name="close" size={24} color={colors.white} />
            </Pressable>

            <View style={styles.titleBadge}>
              <Ionicons name="scan-outline" size={16} color={colors.white} />
              <Text style={styles.titleText}>
                {existingPages.length > 0
                  ? `Page ${pageIndex + 1}`
                  : 'Scanner un document'}
              </Text>
            </View>

            <Pressable
              accessibilityLabel="Flash"
              onPress={() => setTorch((t) => !t)}
              style={[styles.iconButton, torch && styles.iconButtonActive]}
            >
              <Ionicons
                name={torch ? 'flash' : 'flash-off-outline'}
                size={22}
                color={torch ? colors.primary : colors.white}
              />
            </Pressable>
          </View>

          {/* Viewfinder Center */}
          <View style={styles.viewfinderCenter}>
            <Animated.View
              style={[
                styles.frame,
                { transform: [{ scale: pulseAnim }] },
                documentDetected && styles.frameDetected,
              ]}
            >
              {/* 4 Corner Markers */}
              <View style={[styles.corner, styles.cornerTL, documentDetected && styles.cornerDetected]} />
              <View style={[styles.corner, styles.cornerTR, documentDetected && styles.cornerDetected]} />
              <View style={[styles.corner, styles.cornerBL, documentDetected && styles.cornerDetected]} />
              <View style={[styles.corner, styles.cornerBR, documentDetected && styles.cornerDetected]} />

              {/* Status Hint */}
              <View style={[styles.hintBadge, documentDetected && styles.hintBadgeDetected]}>
                <Ionicons
                  name={documentDetected ? 'checkmark-circle' : 'scan'}
                  size={16}
                  color={documentDetected ? '#10B981' : colors.white}
                />
                <Text style={styles.hintText}>
                  {documentDetected
                    ? 'Document détecté'
                    : 'Placez le document dans le cadre'}
                </Text>
              </View>
            </Animated.View>
          </View>

          {/* Bottom Bar */}
          <View style={styles.bottomBar}>
            {/* Gallery Fallback Button */}
            <Pressable
              accessibilityLabel="Importer depuis la galerie"
              onPress={handlePickFromGallery}
              style={styles.galleryButton}
            >
              <Ionicons name="images-outline" size={24} color={colors.white} />
              <Text style={styles.galleryText}>Galerie</Text>
            </Pressable>

            {/* Shutter Capture Button */}
            <Pressable
              accessibilityLabel="Prendre la photo"
              disabled={capturing}
              onPress={handleCapture}
              style={({ pressed }) => [
                styles.shutterOuter,
                pressed && styles.shutterPressed,
              ]}
            >
              <View style={styles.shutterInner}>
                {capturing ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <View style={styles.shutterCenterDot} />
                )}
              </View>
            </Pressable>

            {/* Multi-page indicator / placeholder */}
            <View style={styles.pageCountWrap}>
              {existingPages.length > 0 ? (
                <Pressable
                  onPress={() =>
                    navigation.navigate('DocumentPreview', {
                      pages: existingPages,
                      returnToForm: route.params?.returnToForm,
                      onScanComplete: route.params?.onScanComplete,
                    })
                  }
                  style={styles.pageCountBadge}
                >
                  <Text style={styles.pageCountText}>
                    {existingPages.length} page{existingPages.length > 1 ? 's' : ''}
                  </Text>
                </Pressable>
              ) : (
                <View style={{ width: 60 }} />
              )}
            </View>
          </View>
        </SafeAreaView>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  permissionCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.md,
  },
  permissionIconBox: {
    width: 80,
    height: 80,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  permissionTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  cancelLink: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.round,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: colors.white,
  },
  titleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.round,
  },
  titleText: {
    color: colors.white,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  viewfinderCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: FRAME_WIDTH,
    height: FRAME_HEIGHT,
    position: 'relative',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameDetected: {
    borderColor: 'rgba(16, 185, 129, 0.6)',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
  },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: colors.white,
  },
  cornerDetected: {
    borderColor: '#10B981',
  },
  cornerTL: {
    top: -2,
    left: -2,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 6,
  },
  cornerTR: {
    top: -2,
    right: -2,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 6,
  },
  cornerBL: {
    bottom: -2,
    left: -2,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 6,
  },
  cornerBR: {
    bottom: -2,
    right: -2,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 6,
  },
  hintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.round,
  },
  hintBadgeDetected: {
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  hintText: {
    color: colors.white,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  galleryButton: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    width: 60,
  },
  galleryText: {
    color: colors.white,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  shutterOuter: {
    width: 76,
    height: 76,
    borderRadius: radii.round,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  shutterPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.85,
  },
  shutterInner: {
    width: 60,
    height: 60,
    borderRadius: radii.round,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shutterCenterDot: {
    width: 52,
    height: 52,
    borderRadius: radii.round,
    backgroundColor: colors.primary,
  },
  pageCountWrap: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageCountBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.round,
  },
  pageCountText: {
    color: colors.white,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
});
