import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components';
import {
  cornersToCropArea,
  cropImage,
  getDefaultCornerPoints,
  rotateImage,
  type CornerPoints,
} from '@/services/imageProcessingService';
import type { ScannedPage } from '@/services/pdfService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentCrop'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const PREVIEW_WIDTH = SCREEN_WIDTH * 0.88;
const PREVIEW_HEIGHT = PREVIEW_WIDTH * 1.35;
const CORNER_HANDLE_SIZE = 36;

export function DocumentCropScreen({ navigation, route }: Props) {
  const {
    imageUri: initialImageUri,
    pageIndex,
    existingPages = [],
    returnToForm,
    onScanComplete,
  } = route.params;

  const [currentUri, setCurrentUri] = useState(initialImageUri);
  const [rotation, setRotation] = useState(0);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const [processing, setProcessing] = useState(false);

  // 4 Corner points in display coordinates
  const [corners, setCorners] = useState<CornerPoints>(() =>
    getDefaultCornerPoints(PREVIEW_WIDTH, PREVIEW_HEIGHT, 0.05),
  );

  useEffect(() => {
    Image.getSize(
      currentUri,
      (w, h) => {
        setImageDimensions({ width: w, height: h });
      },
      (err) => {
        console.warn('Image size error:', err);
        setImageDimensions({ width: 1200, height: 1600 });
      },
    );
  }, [currentUri]);

  // Create pan responders for each of the 4 handles
  const createCornerPanResponder = (key: keyof CornerPoints) =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        void Haptics.selectionAsync();
      },
      onPanResponderMove: (_, gestureState) => {
        setCorners((prev) => {
          const current = prev[key];
          const newX = Math.max(0, Math.min(PREVIEW_WIDTH, current.x + gestureState.dx));
          const newY = Math.max(0, Math.min(PREVIEW_HEIGHT, current.y + gestureState.dy));
          return {
            ...prev,
            [key]: { x: newX, y: newY },
          };
        });
      },
      onPanResponderRelease: () => {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      },
    });

  const panTL = useRefPan(createCornerPanResponder('topLeft'));
  const panTR = useRefPan(createCornerPanResponder('topRight'));
  const panBL = useRefPan(createCornerPanResponder('bottomLeft'));
  const panBR = useRefPan(createCornerPanResponder('bottomRight'));

  const handleRotate = async () => {
    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setProcessing(true);
      const rotated = await rotateImage(currentUri, 90);
      setCurrentUri(rotated);
      setRotation((r) => (r + 90) % 360);
    } catch (err) {
      console.warn('Rotation error:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleReset = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCorners(getDefaultCornerPoints(PREVIEW_WIDTH, PREVIEW_HEIGHT, 0.05));
  };

  const handleConfirmCrop = async () => {
    if (!imageDimensions || processing) return;
    setProcessing(true);

    try {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const cropArea = cornersToCropArea(
        corners,
        PREVIEW_WIDTH,
        PREVIEW_HEIGHT,
        imageDimensions.width,
        imageDimensions.height,
      );

      const cropped = await cropImage(
        currentUri,
        imageDimensions.width,
        imageDimensions.height,
        cropArea,
      );

      const newPage: ScannedPage = {
        id: `page_${Date.now()}_${pageIndex}`,
        uri: cropped.uri,
        filterMode: 'auto',
        rotation: 0,
        width: cropped.width,
        height: cropped.height,
      };

      const updatedPages = [...existingPages];
      if (pageIndex < updatedPages.length) {
        updatedPages[pageIndex] = newPage;
      } else {
        updatedPages.push(newPage);
      }

      navigation.navigate('DocumentPreview', {
        pages: updatedPages,
        currentPageIndex: pageIndex,
        returnToForm,
        onScanComplete,
      });
    } catch (err) {
      console.warn('Crop confirm error:', err);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader
        align="center"
        onBack={() => navigation.goBack()}
        title="Ajuster le cadrage"
      />

      <View style={styles.content}>
        <Text style={styles.instructionText}>
          Ajustez les 4 coins pour corriger la perspective du document.
        </Text>

        {/* Crop Viewport Area */}
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: currentUri }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Connected Quadrilateral Frame Borders */}
          <View
            pointerEvents="none"
            style={[
              styles.quadBorder,
              {
                left: Math.min(corners.topLeft.x, corners.bottomLeft.x),
                top: Math.min(corners.topLeft.y, corners.topRight.y),
                width: Math.max(corners.topRight.x, corners.bottomRight.x) - Math.min(corners.topLeft.x, corners.bottomLeft.x),
                height: Math.max(corners.bottomLeft.y, corners.bottomRight.y) - Math.min(corners.topLeft.y, corners.topRight.y),
              },
            ]}
          />

          {/* 4 Interactive Corner Handles */}
          <CornerHandle position={corners.topLeft} panResponder={panTL} cornerType="TL" />
          <CornerHandle position={corners.topRight} panResponder={panTR} cornerType="TR" />
          <CornerHandle position={corners.bottomLeft} panResponder={panBL} cornerType="BL" />
          <CornerHandle position={corners.bottomRight} panResponder={panBR} cornerType="BR" />
        </View>

        {/* Toolbar Controls */}
        <View style={styles.toolbar}>
          <Pressable onPress={handleRotate} style={styles.toolBtn}>
            <Ionicons name="reload-outline" size={22} color={colors.primary} />
            <Text style={styles.toolBtnText}>Tourner</Text>
          </Pressable>

          <Pressable onPress={handleReset} style={styles.toolBtn}>
            <Ionicons name="refresh-outline" size={22} color={colors.primary} />
            <Text style={styles.toolBtnText}>Réinitialiser</Text>
          </Pressable>

          <Pressable onPress={() => navigation.goBack()} style={styles.toolBtn}>
            <Ionicons name="camera-reverse-outline" size={22} color={colors.textSecondary} />
            <Text style={[styles.toolBtnText, { color: colors.textSecondary }]}>Reprendre</Text>
          </Pressable>
        </View>

        {/* Action Button */}
        <View style={styles.bottomAction}>
          <Pressable
            disabled={processing}
            onPress={handleConfirmCrop}
            style={({ pressed }) => [
              styles.confirmBtn,
              pressed && styles.confirmBtnPressed,
            ]}
          >
            {processing ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <>
                <Ionicons name="checkmark-outline" size={22} color={colors.white} />
                <Text style={styles.confirmBtnText}>Valider le cadrage</Text>
              </>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

function useRefPan(panResponder: ReturnType<typeof PanResponder.create>) {
  return panResponder;
}

function CornerHandle({
  position,
  panResponder,
  cornerType,
}: {
  position: { x: number; y: number };
  panResponder: any;
  cornerType: string;
}) {
  return (
    <View
      {...panResponder.panHandlers}
      style={[
        styles.cornerHandle,
        {
          left: position.x - CORNER_HANDLE_SIZE / 2,
          top: position.y - CORNER_HANDLE_SIZE / 2,
        },
      ]}
    >
      <View style={styles.cornerHandleDot} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.lg,
  },
  instructionText: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
    textAlign: 'center',
    marginVertical: spacing.xs,
  },
  previewContainer: {
    width: PREVIEW_WIDTH,
    height: PREVIEW_HEIGHT,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: '#000000',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  quadBorder: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderRadius: 4,
  },
  cornerHandle: {
    position: 'absolute',
    width: CORNER_HANDLE_SIZE,
    height: CORNER_HANDLE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  cornerHandleDot: {
    width: 22,
    height: 22,
    borderRadius: radii.round,
    backgroundColor: '#10B981',
    borderWidth: 3,
    borderColor: colors.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 5,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toolBtn: {
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
  },
  toolBtnText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  bottomAction: {
    width: '100%',
  },
  confirmBtn: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radii.round,
  },
  confirmBtnPressed: {
    opacity: 0.85,
  },
  confirmBtnText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
});
