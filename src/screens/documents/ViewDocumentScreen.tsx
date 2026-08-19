import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader, LicensePlate, Screen, StateView } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { doesDocumentTypeRequireExpiration } from '@/utils/documentData';
import { vehicleName } from '@/utils/vehicle';
import { DeleteDocumentModal } from '@/components/DeleteDocumentModal';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewDocument'>;

export function ViewDocumentScreen({ navigation, route }: Props) {
  const { deleteDocument, documents, vehicles } = useAppData();
  const document = documents.find((item) => item.id === route.params.documentId);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  if (!document) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Ce document a peut-être été supprimé."
          onAction={() => navigation.goBack()}
          title="Document introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  const vehicle = vehicles.find((item) => item.id === document.vehicleId);
  const fileName = document.fileName || 'Document_numerise.pdf';
  const isImage = document.filePath && (
    document.filePath.startsWith('data:image') ||
    document.filePath.startsWith('file://') ||
    /\.(jpg|jpeg|png|webp)$/i.test(document.filePath) ||
    /\.(jpg|jpeg|png|webp)$/i.test(fileName)
  );

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Visualiser le document"
        align="center"
        action={
          <Pressable
            onPress={() => navigation.navigate('EditDocument', { documentId: document.id })}
            style={({ pressed }) => [styles.headerAction, pressed && styles.pressed]}
          >
            <Ionicons name="pencil-outline" size={24} color={colors.primary} />
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Document Viewer */}
        <View style={styles.viewerContainer}>
          <View style={styles.previewContainer}>
            {document.filePath ? (
              <Image source={{ uri: document.filePath }} style={styles.imagePreview} resizeMode="contain" />
            ) : (
              <View style={styles.filePreviewCard}>
                <Ionicons name="document-text-outline" size={56} color={colors.primary} />
                <Text style={styles.filePreviewTitle}>{fileName}</Text>
                <Text style={styles.filePreviewSubtitle}>{document.type}</Text>
              </View>
            )}
          </View>

          <View style={styles.pdfToolbar}>
            <View style={styles.fileBarLeft}>
              <Ionicons name={isImage ? "image-outline" : "document-text-outline"} size={20} color={colors.white} />
              <Text style={styles.fileBarName} numberOfLines={1}>{fileName}</Text>
            </View>
            <View style={styles.pdfToolbarActions}>
              <Pressable
                accessibilityLabel="Télécharger ou partager"
                onPress={async () => {
                  if (!document.filePath) {
                    Alert.alert('Information', 'Aucun fichier attaché à ce document.');
                    return;
                  }
                  try {
                    const isAvailable = await Sharing.isAvailableAsync();
                    if (isAvailable) {
                      await Sharing.shareAsync(document.filePath, {
                        dialogTitle: `Partager ${fileName}`,
                        mimeType: isImage ? 'image/jpeg' : 'application/pdf',
                      });
                    } else {
                      Alert.alert('Information', `Fichier disponible localement : ${fileName}`);
                    }
                  } catch (err) {
                    console.warn('Share error:', err);
                  }
                }}
                style={styles.toolbarBtn}
              >
                <Ionicons name="share-social-outline" size={20} color={colors.white} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Document Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.docTitle}>{document.type}</Text>
          {vehicle && (
            <Text style={styles.docVehicle}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
          )}

          {doesDocumentTypeRequireExpiration(document.type) ? (
            <View style={styles.expirationCard}>
              <View style={styles.expirationIconWrap}>
                <Ionicons name="calendar-outline" size={24} color={colors.warning} />
              </View>
              <View style={styles.expirationTexts}>
                <Text style={styles.expirationLabel}>Date d'expiration</Text>
                <Text style={styles.expirationValue}>{formatDate(document.expirationDate)}</Text>
              </View>
            </View>
          ) : (
            <View style={styles.expirationCard}>
              <View style={[styles.expirationIconWrap, { backgroundColor: '#DCFCE7' }]}>
                <Ionicons name="shield-checkmark-outline" size={24} color={colors.success} />
              </View>
              <View style={styles.expirationTexts}>
                <Text style={styles.expirationLabel}>Statut du document</Text>
                <Text style={[styles.expirationValue, { color: colors.success }]}>
                  Document permanent (Sans expiration)
                </Text>
              </View>
            </View>
          )}

          <Pressable
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
            onPress={() => setDeleteModalVisible(true)}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Supprimer le document</Text>
          </Pressable>
        </View>
      </ScrollView>

      <DeleteDocumentModal
        visible={deleteModalVisible}
        documentName={document.type}
        onCancel={() => setDeleteModalVisible(false)}
        onConfirm={() => {
          setDeleteModalVisible(false);
          void deleteDocument(document.id)
            .then(() => navigation.goBack())
            .catch(() =>
              Alert.alert(
                'Suppression impossible',
                'Vos données sont conservées. Réessayez.',
              ),
            );
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 40,
  },
  headerAction: {
    padding: spacing.xs,
  },
  pressed: {
    opacity: 0.7,
  },
  viewerContainer: {
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  previewContainer: {
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 360,
    padding: spacing.md,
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
  fakePdfHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  fakeLogo: {
    width: 32,
    height: 32,
    backgroundColor: colors.primary,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  fakeCompanyName: {
    fontSize: 12,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  attachedFileName: {
    fontSize: 10,
    color: colors.textSecondary,
  },
  fakePdfDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  fakePdfTitle: {
    fontSize: 13,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginVertical: spacing.sm,
    letterSpacing: 1,
    color: colors.text,
  },
  fakePdfGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.xs,
  },
  fakePdfLabel: {
    width: '30%',
    fontSize: 11,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  fakePdfValue: {
    width: '70%',
    fontSize: 11,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  plateContainer: {
    marginVertical: spacing.xs,
    alignItems: 'flex-start',
  },
  fakePdfText: {
    fontSize: 9,
    lineHeight: 14,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  fakePdfStamp: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: colors.primary,
    position: 'absolute',
    bottom: 20,
    right: 20,
    opacity: 0.3,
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
  pdfToolbar: {
    backgroundColor: colors.primary,
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fileBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flex: 1,
  },
  fileBarName: {
    color: colors.white,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  pdfToolbarActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  toolbarBtn: {
    padding: spacing.xs,
  },
  detailsContainer: {
    paddingHorizontal: spacing.xs,
  },
  docTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  docVehicle: {
    fontSize: typography.sizes.body,
    color: colors.primary,
    fontWeight: typography.weights.medium,
    marginBottom: spacing.lg,
  },
  expirationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
    gap: spacing.md,
  },
  expirationIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.warningSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expirationTexts: {
    flex: 1,
  },
  expirationLabel: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  expirationValue: {
    fontSize: typography.sizes.body,
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radii.md,
  },
  deleteButtonText: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.danger,
  },
});
