import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, StepProgress } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'UploadPdf'>;

export function UploadPdfScreen({ navigation, route }: Props) {
  const { addDocument } = useDocuments();
  const [saving, setSaving] = useState(false);
  const values = route.params.documentValues;
  const fileName = values.fileName || 'Document_numerise.pdf';

  const handleContinue = async () => {
    setSaving(true);
    try {
      const documentId = await addDocument(values as DocumentInput);
      navigation.replace('DocumentAdded', { documentId });
    } catch {
      Alert.alert(
        'Erreur',
        'Impossible de sauvegarder le document.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Upload PDF"
        align="center"
      />
      
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.stepContainer}>
          <StepProgress currentStep={2} totalSteps={4} />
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
              <Ionicons name="document-text" size={24} color={colors.white} />
              <Text style={styles.pdfIconText}>PDF</Text>
            </View>
            <View style={styles.selectedDocInfo}>
              <Text style={styles.selectedDocName}>{fileName}</Text>
              <Text style={styles.selectedDocMeta}>1.2 Mo • PDF</Text>
            </View>
            <View style={styles.trashIconBox}>
              <Ionicons name="trash-outline" size={20} color={colors.textSecondary} />
            </View>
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
            <View style={styles.previewPaper}>
              {/* Fake PDF Content */}
              <View style={styles.fakePdfHeader}>
                <View style={styles.fakeLogo} />
                <Text style={styles.fakeCompanyName}>{values.issuer || 'ASSURANCE MAROC'}</Text>
              </View>
              <View style={styles.fakePdfDivider} />
              <Text style={styles.fakePdfTitle}>ATTESTATION D'ASSURANCE</Text>
              <View style={styles.fakePdfDivider} />
              
              <View style={styles.fakePdfGrid}>
                <Text style={styles.fakePdfLabel}>N° Police</Text>
                <Text style={styles.fakePdfValue}>:   {values.number || 'POL12345678'}</Text>
                
                <Text style={styles.fakePdfLabel}>Véhicule</Text>
                <Text style={styles.fakePdfValue}>:   Renault Clio</Text>
              </View>

              <Text style={styles.fakePdfText}>
                Le présent document atteste que le véhicule ci-dessus mentionné est assuré.
              </Text>

              <View style={styles.fakePdfStamp} />
            </View>
            
            {/* Zoom Controls Overlay */}
            <View style={styles.zoomControls}>
              <View style={styles.zoomButton}>
                <Ionicons name="remove" size={20} color={colors.textSecondary} />
              </View>
              <View style={styles.zoomButton}>
                <Ionicons name="add" size={20} color={colors.textSecondary} />
              </View>
            </View>

            {/* Page Indicator */}
            <View style={styles.pageIndicator}>
              <Text style={styles.pageIndicatorText}>1 / 2</Text>
            </View>
          </View>
        </View>

        {/* Informations du fichier */}
        <View style={styles.group}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIconWrap}>
              <Ionicons name="document-text-outline" size={16} color={colors.primary} />
            </View>
            <Text style={styles.sectionTitle}>Informations du fichier</Text>
          </View>
          <AppCard style={styles.infoCard}>
            <View style={styles.infoRow}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="document-outline" size={16} color={colors.primary} />
                <Text style={styles.infoLabel}>Nom du fichier</Text>
              </View>
              <Text style={styles.infoValue}>{fileName}</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="document-text-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.infoLabel}>Type de fichier</Text>
              </View>
              <Text style={styles.infoValue}>PDF</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="server-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.infoLabel}>Taille du fichier</Text>
              </View>
              <Text style={styles.infoValue}>1.2 Mo</Text>
            </View>
            <View style={styles.infoDivider} />
            <View style={styles.infoRow}>
              <View style={styles.infoRowLeft}>
                <Ionicons name="copy-outline" size={16} color={colors.textSecondary} />
                <Text style={styles.infoLabel}>Pages</Text>
              </View>
              <Text style={styles.infoValue}>2 pages</Text>
            </View>
          </AppCard>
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
            title="Continuer"
            rightIcon={<Ionicons name="arrow-forward" size={20} color={colors.white} />}
          />
        </View>
      </ScrollView>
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
    width: 40,
    height: 48,
    backgroundColor: colors.danger,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  pdfIconText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
    marginTop: 2,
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
    backgroundColor: colors.backgroundSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContainer: {
    backgroundColor: '#F3F4F6',
    borderRadius: radii.lg,
    padding: spacing.md,
    alignItems: 'center',
    position: 'relative',
    height: 400,
  },
  previewPaper: {
    backgroundColor: colors.white,
    width: '90%',
    height: '100%',
    padding: spacing.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  fakePdfHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  fakeLogo: {
    width: 40,
    height: 40,
    backgroundColor: '#1E3A8A',
    marginRight: spacing.md,
  },
  fakeCompanyName: {
    fontSize: 12,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  fakePdfDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  fakePdfTitle: {
    fontSize: 14,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginVertical: spacing.md,
    letterSpacing: 1,
  },
  fakePdfGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
  },
  fakePdfLabel: {
    width: '35%',
    fontSize: 10,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  fakePdfValue: {
    width: '65%',
    fontSize: 10,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  fakePdfText: {
    fontSize: 9,
    lineHeight: 14,
    marginTop: spacing.lg,
  },
  fakePdfStamp: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#3B82F6',
    position: 'absolute',
    bottom: 40,
    right: 30,
    opacity: 0.5,
  },
  zoomControls: {
    position: 'absolute',
    bottom: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radii.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  zoomButton: {
    padding: spacing.sm,
  },
  pageIndicator: {
    position: 'absolute',
    bottom: spacing.md,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radii.round,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  pageIndicatorText: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
  },
  infoCard: {
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  infoRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  infoLabel: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    color: colors.text,
  },
  infoDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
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
  }
});
