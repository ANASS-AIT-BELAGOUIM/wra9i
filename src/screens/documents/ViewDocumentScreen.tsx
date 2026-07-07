import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';
import { DeleteDocumentModal } from '@/components/DeleteDocumentModal';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewDocument'>;

export function ViewDocumentScreen({ navigation, route }: Props) {
  const { deleteDocument, documents } = useDocuments();
  const { vehicles } = useVehicle();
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
  const subtitle = [document.issuer, document.number ? `N° ${document.number}` : undefined]
    .filter(Boolean)
    .join(' • ');

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Visualiser"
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
        
        {/* Fake PDF Viewer */}
        <View style={styles.viewerContainer}>
          <View style={styles.previewContainer}>
            <View style={styles.previewPaper}>
              {/* Fake PDF Content */}
              <View style={styles.fakePdfHeader}>
                <View style={styles.fakeLogo} />
                <Text style={styles.fakeCompanyName}>{document.issuer || 'ASSURANCE MAROC'}</Text>
              </View>
              <View style={styles.fakePdfDivider} />
              <Text style={styles.fakePdfTitle}>ATTESTATION D'ASSURANCE</Text>
              <View style={styles.fakePdfDivider} />
              
              <View style={styles.fakePdfGrid}>
                <Text style={styles.fakePdfLabel}>N° Police</Text>
                <Text style={styles.fakePdfValue}>:   {document.number || 'POL12345678'}</Text>
                
                <Text style={styles.fakePdfLabel}>Véhicule</Text>
                <Text style={styles.fakePdfValue}>:   {vehicle ? vehicleName(vehicle.brand, vehicle.model) : ''}</Text>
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
          <View style={styles.pdfToolbar}>
            <View style={styles.pdfToolbarActions}>
              <Pressable style={styles.toolbarBtn}>
                <Ionicons name="download-outline" size={20} color={colors.white} />
              </Pressable>
              <Pressable style={styles.toolbarBtn}>
                <Ionicons name="share-social-outline" size={20} color={colors.white} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* Document Details */}
        <View style={styles.detailsContainer}>
          <Text style={styles.docTitle}>{document.type}</Text>
          <Text style={styles.docSubtitle}>{subtitle}</Text>
          {vehicle && (
            <Text style={styles.docVehicle}>{vehicleName(vehicle.brand, vehicle.model)}</Text>
          )}

          <View style={styles.expirationCard}>
            <View style={styles.expirationIconWrap}>
              <Ionicons name="calendar-outline" size={24} color={colors.warning} />
            </View>
            <View style={styles.expirationTexts}>
              <Text style={styles.expirationLabel}>Date d'expiration</Text>
              <Text style={styles.expirationValue}>{formatDate(document.expirationDate)}</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
            onPress={() => setDeleteModalVisible(true)}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
            <Text style={styles.deleteButtonText}>Supprimer</Text>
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
    position: 'relative',
    height: 350,
    padding: spacing.md,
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
  pdfToolbar: {
    backgroundColor: colors.primary,
    padding: spacing.sm,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  pdfToolbarActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  toolbarBtn: {
    padding: spacing.xs,
  },
  detailsContainer: {
    paddingHorizontal: spacing.sm,
  },
  docTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  docSubtitle: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    marginBottom: 4,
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
