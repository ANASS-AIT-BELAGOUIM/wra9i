import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, StepProgress } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'UploadPdf'>;

export function UploadPdfScreen({ navigation, route }: Props) {
  const { addDocument, documents } = useAppData();
  const [saving, setSaving] = useState(false);
  const [errorModal, setErrorModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
    isDuplicate: boolean;
    existingDocId?: string;
  }>({ visible: false, title: '', message: '', isDuplicate: false });

  const values = route.params.documentValues;
  const fileName = values.fileName || 'Document_numerise.pdf';

  const handleContinue = async () => {
    setSaving(true);
    try {
      const documentId = await addDocument(values as DocumentInput);
      navigation.replace('DocumentAdded', { documentId });
    } catch (error: unknown) {
      const message =
        error instanceof Error && error.message !== 'storage-write-failed'
          ? error.message
          : 'Impossible de sauvegarder le document.';

      // Check if it's a duplicate document error
      const existingDoc = documents.find(
        (doc) => doc.vehicleId === values.vehicleId && doc.type === values.type,
      );

      setErrorModal({
        visible: true,
        title: existingDoc ? 'Document déjà existant' : 'Erreur',
        message,
        isDuplicate: !!existingDoc,
        existingDocId: existingDoc?.id,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEditExisting = () => {
    setErrorModal((prev) => ({ ...prev, visible: false }));
    if (errorModal.existingDocId) {
      navigation.replace('EditDocument', { documentId: errorModal.existingDocId });
    }
  };

  const handleDismissError = () => {
    setErrorModal((prev) => ({ ...prev, visible: false }));
    navigation.goBack();
  };

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Confirmation du document"
        align="center"
      />
      
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stepContainer}>
          <StepProgress currentStep={2} totalSteps={2} />
        </View>

        {/* Document sélectionné */}
        <View style={styles.group}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="document-text-outline" size={16} color={colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Document sélectionné</Text>
          </View>
          <AppCard style={styles.selectedDocCard}>
            <View style={styles.pdfIconBox}>
              <Ionicons name="document-text" size={22} color={colors.white} />
            </View>
            <View style={styles.selectedDocInfo}>
              <Text style={styles.selectedDocName}>{fileName}</Text>
              <Text style={styles.selectedDocMeta}>{values.type || 'Document'}</Text>
            </View>
            <Pressable onPress={() => navigation.goBack()} style={styles.trashIconBox}>
              <Ionicons name="trash-outline" size={20} color={colors.danger} />
            </Pressable>
          </AppCard>
        </View>

        {/* Aperçu du document */}
        <View style={styles.group}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="eye-outline" size={16} color={colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Aperçu du document</Text>
          </View>
          <View style={styles.previewContainer}>
            {values.filePath ? (
              <Image source={{ uri: values.filePath }} style={styles.imagePreview} resizeMode="contain" />
            ) : (
              <View style={styles.filePreviewCard}>
                <Ionicons name="document-text-outline" size={56} color={colors.primary} />
                <Text style={styles.filePreviewTitle}>{fileName}</Text>
                <Text style={styles.filePreviewSubtitle}>{values.type || 'Document'}</Text>
              </View>
            )}
          </View>
        </View>

        {/* Alert box */}
        <View style={styles.alertBox}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={styles.alertText}>
            Assurez-vous que le document est lisible et complet avant de continuer.
          </Text>
        </View>

        <View style={styles.formActions}>
          <AppButton
            loading={saving}
            onPress={handleContinue}
            title="Enregistrer le document"
            leftIcon={<Ionicons name="checkmark-circle-outline" size={20} color={colors.white} />}
          />
        </View>
      </ScrollView>

      {/* ── Error Modal (beautifully designed) ──────────────────────── */}
      <Modal
        animationType="fade"
        transparent
        visible={errorModal.visible}
        onRequestClose={handleDismissError}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {/* Icon */}
            <View style={styles.modalIconContainer}>
              <View style={styles.modalIconCircle}>
                <Ionicons
                  name={errorModal.isDuplicate ? 'documents-outline' : 'alert-circle-outline'}
                  size={36}
                  color={colors.danger}
                />
              </View>
            </View>

            {/* Title */}
            <Text style={styles.modalTitle}>{errorModal.title}</Text>

            {/* Message */}
            <Text style={styles.modalMessage}>{errorModal.message}</Text>

            {/* Tip box for duplicate */}
            {errorModal.isDuplicate && (
              <View style={styles.modalTipBox}>
                <Ionicons name="bulb-outline" size={18} color="#92400E" />
                <Text style={styles.modalTipText}>
                  Vous pouvez modifier le document existant pour mettre à jour ses informations et sa date d'expiration.
                </Text>
              </View>
            )}

            {/* Actions */}
            <View style={styles.modalActions}>
              {errorModal.isDuplicate && (
                <AppButton
                  onPress={handleEditExisting}
                  title="Modifier l'existant"
                  leftIcon={<Ionicons name="create-outline" size={20} color={colors.white} />}
                />
              )}
              <AppButton
                onPress={handleDismissError}
                title="Retour"
                variant="outline"
              />
            </View>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  stepContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  group: {
    gap: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sectionIconWrap: {
    width: 28,
    height: 28,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  selectedDocCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  pdfIconBox: {
    width: 44,
    height: 44,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  selectedDocInfo: {
    flex: 1,
  },
  selectedDocName: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  selectedDocMeta: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  trashIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    height: 280,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: radii.md,
  },
  filePreviewCard: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  filePreviewTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    textAlign: 'center',
  },
  filePreviewSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: colors.primarySoft,
    padding: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: spacing.sm,
  },
  alertText: {
    flex: 1,
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  formActions: {
    marginTop: spacing.sm,
  },

  /* ── Error Modal Styles ──────────────────────────────────────── */
  modalOverlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.xl,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  modalIconContainer: {
    marginBottom: spacing.md,
  },
  modalIconCircle: {
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1.5,
    borderRadius: 999,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  modalMessage: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    lineHeight: 22,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  modalTipBox: {
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
    padding: spacing.md,
    width: '100%',
  },
  modalTipText: {
    color: '#92400E',
    flex: 1,
    fontSize: typography.sizes.caption,
    lineHeight: 18,
  },
  modalActions: {
    gap: spacing.sm,
    width: '100%',
  },
});

