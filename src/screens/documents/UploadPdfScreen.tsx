import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, StepProgress } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'UploadPdf'>;

export function UploadPdfScreen({ navigation, route }: Props) {
  const { addDocument } = useAppData();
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
});
