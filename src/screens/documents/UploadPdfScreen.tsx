import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { AppButton } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useNotifications } from '@/context/NotificationContext';
import { getBase64URI } from '@/utils/fileToBase64';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'UploadPdf'>;

const TOTAL_STEPS = 4;
const CURRENT_STEP = 2;



type FileDetails = {
  name: string;
  uri: string;
  size: string;
  type: string;
  pages: string;
};

export function UploadPdfScreen({ navigation, route }: Props) {
  const { addDocument } = useDocuments();
  const { unreadCount } = useNotifications();
  const [file, setFile] = useState<FileDetails | null>(null);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf'],
        copyToCacheDirectory: true,
      });

      if (result.canceled === false) {
        const pickedFile = result.assets[0];
        const sizeMb = pickedFile.size ? (pickedFile.size / (1024 * 1024)).toFixed(1) : '1.2';
        
        let finalUri = pickedFile.uri;
        try {
          finalUri = await getBase64URI(pickedFile.uri, 'application/pdf');
        } catch (e) {
          console.log('Failed to convert PDF to base64, falling back to local URI', e);
        }

        setFile({
          name: pickedFile.name || 'Assurance_2025.pdf',
          uri: finalUri,
          size: `${sizeMb} Mo`,
          type: 'PDF',
          pages: '2 pages', // Mocked since we can't easily parse PDF pages in RN without native modules
        });
      }
    } catch (err) {
      console.log('Error picking document', err);
    }
  };

  const handleDelete = () => {
    setFile(null);
  };

  const handleContinue = () => {
    if (!file) return;

    const documentId = addDocument({
      ...route.params.document,
      addedAt: new Date().toISOString(),
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      fileUri: file.uri,
      pages: file.pages,
    });
    navigation.replace('DocumentAdded', { documentId });
  };

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
        >
          <Ionicons color={colors.text} name="arrow-back-outline" size={24} />
        </Pressable>
        <Text style={styles.headerTitle}>Upload PDF</Text>
        <View>
          <Pressable
            accessibilityLabel="Ouvrir les notifications"
            accessibilityRole="button"
            onPress={() => navigation.navigate('NotificationsList')}
            style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.text} name="notifications-outline" size={24} />
          </Pressable>
          {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
        </View>
      </View>

      {/* ── Progress Steps ── */}
      <View style={styles.progressContainer}>
        <View style={styles.progressRow}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <View
              key={i}
              style={[
                styles.progressSegment,
                i + 1 < CURRENT_STEP
                  ? styles.progressActive
                  : i + 1 === CURRENT_STEP
                    ? styles.progressCurrent
                    : styles.progressInactive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressLabel}>
          Étape {CURRENT_STEP} sur {TOTAL_STEPS}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {!file ? (
          // Empty State
          <View style={styles.emptyUploadContainer}>
            <View style={styles.uploadBox}>
              <Ionicons color={colors.primary} name="cloud-upload-outline" size={48} />
              <Text style={styles.uploadMainText}>Glissez votre document ici</Text>
              <Text style={styles.uploadOrText}>ou</Text>
              <Pressable
                onPress={handlePickDocument}
                style={({ pressed }) => [styles.uploadChooseButton, pressed && styles.pressed]}
              >
                <Ionicons color={colors.primary} name="document-attach-outline" size={20} />
                <Text style={styles.uploadChooseText}>Sélectionner un PDF</Text>
              </Pressable>
              <Text style={styles.uploadHint}>Format PDF uniquement • Max 10 Mo</Text>
            </View>
          </View>
        ) : (
          // Populated State (Mockup)
          <>
            {/* ── Document sélectionné ── */}
            <View style={styles.sectionRow}>
              <View style={styles.sectionIcon}>
                <Ionicons color={colors.primary} name="document-text-outline" size={16} />
              </View>
              <Text style={styles.sectionTitle}>Document sélectionné</Text>
            </View>

            <View style={styles.selectedFileCard}>
              <View style={styles.pdfIconBox}>
                <Ionicons color={colors.white} name="document-text" size={28} />
              </View>
              <View style={styles.fileInfoText}>
                <Text style={styles.fileName}>{file.name}</Text>
                <Text style={styles.fileMeta}>
                  {file.size} • {file.type}
                </Text>
              </View>
              <Pressable
                onPress={handleDelete}
                style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]}
              >
                <Ionicons color="#5874A3" name="trash-outline" size={20} />
              </Pressable>
            </View>

            {/* ── Aperçu du document ── */}
            <View style={styles.sectionRow}>
              <View style={styles.sectionIcon}>
                <Ionicons color={colors.primary} name="eye-outline" size={16} />
              </View>
              <Text style={styles.sectionTitle}>Aperçu du document</Text>
            </View>

            <View style={[styles.previewContainer, { overflow: 'hidden', padding: 0 }]}>
              {Platform.OS === 'web' ? (
                // @ts-ignore: iframe is perfectly valid on react-native-web
                <iframe src={file.uri} style={{ width: '100%', height: '100%', border: 'none' }} />
              ) : (
                <WebView 
                  source={{ uri: file.uri }} 
                  style={{ flex: 1, width: '100%', height: '100%' }} 
                  originWhitelist={['*']}
                  allowFileAccess={true}
                  allowUniversalAccessFromFileURLs={true}
                  allowFileAccessFromFileURLs={true}
                />
              )}
            </View>

            {/* ── Informations du fichier ── */}
            <View style={styles.sectionRow}>
              <View style={styles.sectionIcon}>
                <Ionicons color={colors.primary} name="information-circle-outline" size={16} />
              </View>
              <Text style={styles.sectionTitle}>Informations du fichier</Text>
            </View>

            <View style={styles.infoCard}>
              <InfoRow icon="document-outline" label="Nom du fichier" value={file.name} />
              <InfoRow icon="document-text-outline" label="Type de fichier" value={file.type} />
              <InfoRow icon="server-outline" label="Taille du fichier" value={file.size} />
              <InfoRow icon="albums-outline" label="Pages" value={file.pages} noBorder />
            </View>

            {/* ── Warning Banner ── */}
            <View style={styles.warningBanner}>
              <Ionicons color={colors.primary} name="information-circle-outline" size={20} />
              <Text style={styles.warningText}>
                Assurez-vous que le document est lisible et complet avant de continuer.
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* ── Bottom Button ── */}
      {file && (
        <View style={styles.bottomBar}>
          <AppButton
            title="Continuer"
            rightIcon={<Ionicons color={colors.white} name="arrow-forward" size={20} />}
            onPress={handleContinue}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

/* ── Sub-components ── */
function InfoRow({ icon, label, value, noBorder }: { icon: React.ComponentProps<typeof Ionicons>['name'], label: string, value: string, noBorder?: boolean }) {
  return (
    <View style={[styles.infoRow, !noBorder && styles.infoRowBorder]}>
      <View style={styles.infoLabelWrap}>
        <Ionicons name={icon} size={18} color="#8396B7" />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue} numberOfLines={1} ellipsizeMode="middle">{value}</Text>
    </View>
  );
}

/* ── Styles ── */
const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
  },

  /* Header */
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...shadows.soft,
  },
  notificationDot: {
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    height: 12,
    position: 'absolute',
    right: -2,
    top: -2,
    width: 12,
  },

  /* Progress */
  progressContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
    marginBottom: 8,
  },
  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  progressActive: {
    backgroundColor: colors.primary,
  },
  progressCurrent: {
    backgroundColor: '#096BEE', // matching the blue in the mockup
  },
  progressInactive: {
    backgroundColor: '#E8EEF8',
  },
  progressLabel: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },

  /* Content */
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.mdSm,
  },

  /* Sections */
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sectionIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
  },
  sectionTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },

  /* Empty Upload */
  emptyUploadContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xxxl,
  },
  uploadBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 2,
    borderStyle: 'dashed',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.md,
    gap: 8,
  },
  uploadMainText: {
    color: '#0B2B5A',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    marginTop: spacing.sm,
  },
  uploadOrText: {
    color: '#8396B7',
    fontSize: typography.sizes.body,
  },
  uploadChooseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.mdSm,
    marginTop: spacing.sm,
  },
  uploadChooseText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  uploadHint: {
    color: '#8396B7',
    fontSize: typography.sizes.small,
    marginTop: spacing.md,
  },

  /* Selected File Card */
  selectedFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.soft,
  },
  pdfIconBox: {
    width: 48,
    height: 48,
    backgroundColor: colors.danger,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfoText: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  fileMeta: {
    color: '#8396B7',
    fontSize: typography.sizes.small,
  },
  deleteBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: '#F4F7FB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Preview Container */
  previewContainer: {
    backgroundColor: '#F4F7FB',
    borderRadius: radii.md,
    padding: spacing.md,
    position: 'relative',
    height: 380,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewWrapper: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.white,
    ...shadows.card,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  paginationBadge: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
    backgroundColor: '#E8EEF8',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.round,
  },
  paginationText: {
    color: '#0B2B5A',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
  zoomControls: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    gap: 8,
  },
  zoomBtn: {
    width: 36,
    height: 36,
    backgroundColor: colors.white,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.soft,
  },

  /* Info Card */
  infoCard: {
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  infoRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#E8EEF8',
  },
  infoLabelWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoLabel: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  infoValue: {
    color: '#0B2B5A',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    maxWidth: '50%',
    textAlign: 'right',
  },

  /* Warning Banner */
  warningBanner: {
    flexDirection: 'row',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.mdSm,
  },
  warningText: {
    flex: 1,
    color: colors.primary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
    fontWeight: typography.weights.medium,
  },

  /* Bottom Bar */
  bottomBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
    backgroundColor: colors.white,
  },
});
