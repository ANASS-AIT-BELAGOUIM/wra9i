import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type AttachmentPlaceholderProps = {
  description?: string;
  label?: string;
  onChange: (fileName?: string, filePath?: string) => void;
  onPermissionRequired?: () => void;
  placeholderValue?: string;
  value?: string;
};

const triggerWebFileInput = (
  accept: string,
  capture: boolean,
  onSelect: (fileName: string, filePath: string) => void,
) => {
  if (typeof document !== 'undefined') {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    if (capture) {
      input.setAttribute('capture', 'environment');
    }
    input.onchange = (e: any) => {
      const file = e.target?.files?.[0];
      if (file) {
        const objectUrl = URL.createObjectURL(file);
        onSelect(file.name || `Document_${Date.now()}.jpg`, objectUrl);
      }
    };
    input.click();
  }
};

export function AttachmentPlaceholder({
  description = 'PDF ou Photo (Taille max 5Mo)',
  label,
  onChange,
  onPermissionRequired,
  value,
}: AttachmentPlaceholderProps) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [modalVisible, setModalVisible] = useState(false);

  const checkPermissionsAndOpen = async () => {
    if (Platform.OS === 'web') {
      setModalVisible(true);
      return;
    }
    // Check current permission status without prompting
    const cameraStatus = await ImagePicker.getCameraPermissionsAsync();
    const libraryStatus = await ImagePicker.getMediaLibraryPermissionsAsync();
    const isGranted = cameraStatus.granted || libraryStatus.granted;

    if (isGranted) {
      setModalVisible(true);
    } else if (cameraStatus.canAskAgain || libraryStatus.canAskAgain) {
      // Permissions not yet asked — navigate to permission screen
      if (onPermissionRequired) {
        onPermissionRequired();
      } else {
        // Fallback: request inline
        const cam = await ImagePicker.requestCameraPermissionsAsync();
        const lib = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (cam.granted || lib.granted) setModalVisible(true);
      }
    } else {
      // Permanently denied — prompt user to go to Settings
      Alert.alert(
        'Autorisation requise',
        'Veuillez autoriser l\'accès à la caméra et à la galerie dans les paramètres de votre téléphone.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Ouvrir les réglages', onPress: () => void Linking.openSettings() },
        ],
      );
    }
  };

  const handleCardPress = () => {
    if (value) {
      onChange(undefined, undefined);
    } else {
      void checkPermissionsAndOpen();
    }
  };

  const handleScanWithCamera = () => {
    setModalVisible(false);
    navigation.navigate('DocumentScanner', {
      onScanComplete: (fileName: string, filePath: string) => {
        onChange(fileName, filePath);
      },
    });
  };

  const handlePickFromGallery = async () => {
    setModalVisible(false);

    if (Platform.OS === 'web') {
      triggerWebFileInput('image/*', false, (fileName, filePath) => onChange(fileName, filePath));
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const name = asset.fileName || `Photo_Document_${Date.now()}.jpg`;
        onChange(name, asset.uri);
      }
    } catch (err) {
      console.warn('Gallery pick error:', err);
    }
  };

  const handlePickDocument = async () => {
    setModalVisible(false);

    if (Platform.OS === 'web') {
      triggerWebFileInput('application/pdf,image/*', false, (fileName, filePath) => onChange(fileName, filePath));
      return;
    }

    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });
      if (!result.canceled && result.assets?.[0]) {
        const asset = result.assets[0];
        const name = asset.name || `Document_${Date.now()}.pdf`;
        onChange(name, asset.uri);
      }
    } catch {
      onChange(`Document_${Date.now()}.pdf`, undefined);
    }
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <Pressable
        onPress={handleCardPress}
        style={({ pressed }) => [
          styles.card,
          value ? styles.cardFilled : styles.cardDashed,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.iconContainer, value && styles.iconContainerFilled]}>
          <Ionicons
            color={value ? colors.white : colors.primary}
            name={value ? 'document-text' : 'cloud-upload-outline'}
            size={26}
          />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, value && styles.titleFilled]} numberOfLines={1}>
            {value ? value : 'Ajouter un fichier (Scanner ou Importer)'}
          </Text>
          {!value && <Text style={styles.description}>{description}</Text>}
        </View>
        {value ? (
          <Pressable onPress={() => onChange(undefined, undefined)} style={styles.removeIconWrap}>
            <Ionicons name="close-circle" size={24} color={colors.danger} />
          </Pressable>
        ) : (
          <View style={styles.addActionsRow}>
            <Ionicons name="scan-outline" size={20} color={colors.primary} />
            <Ionicons name="images-outline" size={20} color={colors.primary} />
            <Ionicons name="document-text-outline" size={20} color={colors.primary} />
          </View>
        )}
      </Pressable>

      {/* ── Selection Modal (Scanner vs Gallery vs PDF) ───────────────── */}
      <Modal
        animationType="slide"
        transparent
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setModalVisible(false)}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter un document</Text>
              <Pressable onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color={colors.textSecondary} />
              </Pressable>
            </View>

            {/* Option 1: Scanner avec la caméra */}
            <Pressable style={styles.modalOption} onPress={handleScanWithCamera}>
              <View style={[styles.modalOptionIcon, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="scan" size={24} color={colors.primary} />
              </View>
              <View style={styles.modalOptionText}>
                <Text style={styles.modalOptionTitle}>Scanner avec la caméra</Text>
                <Text style={styles.modalOptionSubtitle}>Détection des contours et numérisation PDF</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            {/* Option 2: Importer depuis la galerie */}
            <Pressable style={styles.modalOption} onPress={() => void handlePickFromGallery()}>
              <View style={[styles.modalOptionIcon, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="images" size={24} color={colors.success} />
              </View>
              <View style={styles.modalOptionText}>
                <Text style={styles.modalOptionTitle}>Importer depuis la galerie</Text>
                <Text style={styles.modalOptionSubtitle}>Choisir une photo enregistrée sur le téléphone</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>

            {/* Option 3: Choisir un fichier PDF */}
            <Pressable style={styles.modalOption} onPress={() => void handlePickDocument()}>
              <View style={[styles.modalOptionIcon, { backgroundColor: '#FAF5FF' }]}>
                <Ionicons name="document-text" size={24} color="#8B5CF6" />
              </View>
              <View style={styles.modalOptionText}>
                <Text style={styles.modalOptionTitle}>Choisir un fichier PDF</Text>
                <Text style={styles.modalOptionSubtitle}>Sélectionner un document existant</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  card: {
    alignItems: 'center',
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardDashed: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  cardFilled: {
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: colors.primarySoft,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  pressed: {
    opacity: 0.8,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E0EBFF',
    width: 44,
    height: 44,
    borderRadius: radii.md,
  },
  iconContainerFilled: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: radii.sm,
  },
  copy: {
    flex: 1,
    alignItems: 'flex-start',
  },
  title: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  titleFilled: {
    color: colors.text,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  removeIconWrap: {
    padding: spacing.xs,
  },
  addActionsRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
  },
  modalOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  modalTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.md,
    gap: spacing.md,
  },
  modalOptionIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOptionText: {
    flex: 1,
  },
  modalOptionTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  modalOptionSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
