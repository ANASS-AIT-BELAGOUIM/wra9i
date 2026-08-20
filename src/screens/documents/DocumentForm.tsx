import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AttachmentPlaceholder, DateInput, LicensePlate, StepProgress } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { Vehicle, VehicleDocument, VehicleType } from '@/types/models';
import { getDocumentStatus } from '@/utils/date';
import {
  doesDocumentTypeRequireExpiration,
  getDocumentTypesForVehicleType,
} from '@/utils/documentData';
import { getVehicleImage, vehicleName } from '@/utils/vehicle';

export type DocumentFormValues = DocumentInput;

type Props = {
  initial?: VehicleDocument;
  initialVehicleId?: string;
  onCancel: () => void;
  onPermissionRequired?: () => void;
  onSubmit: (values: DocumentFormValues) => Promise<void>;
  vehicles: Vehicle[];
};

export function DocumentForm({
  initial,
  initialVehicleId,
  onCancel,
  onPermissionRequired,
  onSubmit,
  vehicles,
}: Props) {
  const { settings, documents: allDocuments } = useAppData();
  const [vehicleId, setVehicleId] = useState(
    initial?.vehicleId ?? initialVehicleId ?? vehicles[0]?.id ?? '',
  );
  const [type, setType] = useState(initial?.type ?? '');
  const [expirationDate, setExpirationDate] = useState(
    initial?.expirationDate ?? '',
  );
  const [fileName, setFileName] = useState(initial?.fileName);
  const [filePath, setFilePath] = useState(initial?.filePath);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [typeModalVisible, setTypeModalVisible] = useState(false);

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
  const allDocTypesForVehicle = getDocumentTypesForVehicleType(selectedVehicle?.type);

  // When creating a new document, filter out types already used by this vehicle
  const usedTypeNames = !initial
    ? new Set(
        allDocuments
          .filter((doc) => doc.vehicleId === vehicleId)
          .map((doc) => doc.type),
      )
    : new Set<string>();

  const availableDocTypes = allDocTypesForVehicle.filter(
    (dt) => !usedTypeNames.has(dt.name),
  );

  const requiresExpiration = type ? doesDocumentTypeRequireExpiration(type) : true;

  const submit = async () => {
    setSubmitted(true);
    if (!vehicleId || !type) return;
    if (requiresExpiration && !expirationDate) return;

    setSaving(true);
    try {
      await onSubmit({
        vehicleId,
        type,
        expirationDate: requiresExpiration ? expirationDate : 'N/A',
        fileName,
        filePath,
      });
    } finally {
      setSaving(false);
    }
  };

  const computedStatus =
    requiresExpiration && expirationDate
      ? getDocumentStatus(expirationDate, type, settings.expiringSoonDays ?? 30)
      : 'upToDate';

  return (
    <View style={styles.form}>
      {!initial && (
        <View style={styles.stepContainer}>
          <StepProgress currentStep={1} totalSteps={2} />
        </View>
      )}

      {/* Vehicle Card */}
      <View style={styles.group}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionIconWrap}>
            <Ionicons name="car-outline" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Véhicule</Text>
        </View>
        <Pressable
          onPress={() => setVehicleModalVisible(true)}
          style={[styles.vehicleCard, submitted && !vehicleId && styles.errorBorder]}
        >
          <Image source={getVehicleImage(selectedVehicle?.type)} style={styles.vehicleImage} resizeMode="contain" />
          <View style={styles.vehicleInfo}>
            <Text style={styles.vehicleTitle}>
              {selectedVehicle ? vehicleName(selectedVehicle.brand, selectedVehicle.model) : 'Choisir un véhicule'}
            </Text>
            {selectedVehicle ? (
              <View style={styles.vehiclePlateRow}>
                <LicensePlate plate={selectedVehicle.licensePlate} />
              </View>
            ) : null}
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
        </Pressable>
        {submitted && !vehicleId && (
          <Text style={styles.error}>Choisissez un véhicule.</Text>
        )}
      </View>

      {/* Informations du document */}
      <View style={styles.group}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionIconWrap}>
            <Ionicons name="document-text-outline" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Informations du document</Text>
        </View>

        <Text style={styles.label}>
          Type de document <Text style={styles.required}>*</Text>
        </Text>
        <Pressable
          style={[styles.dropdown, submitted && !type && styles.errorBorder]}
          onPress={() => setTypeModalVisible(true)}
        >
          <View style={styles.dropdownLeft}>
            <Ionicons name="document-outline" size={20} color={colors.textSecondary} style={{ marginRight: spacing.sm }} />
            <Text style={[styles.dropdownText, !type && styles.dropdownPlaceholder]}>
              {type || 'Choisir le type de document'}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
        </Pressable>
        {submitted && !type && (
          <Text style={styles.error}>Choisissez un type de document.</Text>
        )}

        {/* Expiration date ONLY shown when requiresExpiration is true */}
        {requiresExpiration ? (
          <>
            <DateInput
              error={
                submitted && !expirationDate
                  ? 'La date est obligatoire.'
                  : undefined
              }
              label="Date d'expiration"
              onChange={setExpirationDate}
              required
              value={expirationDate}
            />

            <Text style={styles.label}>Statut (calculé automatiquement)</Text>
            <View style={styles.statusGrid}>
              <View style={[styles.statusCard, computedStatus === 'upToDate' && styles.statusCardActiveUpToDate]}>
                <Ionicons name="checkmark-circle-outline" size={26} color={computedStatus === 'upToDate' ? colors.success : colors.textMuted} />
                <Text style={[styles.statusLabel, computedStatus === 'upToDate' && { color: colors.success, fontWeight: '700' }]}>À jour</Text>
              </View>

              <View style={[styles.statusCard, computedStatus === 'expiringSoon' && styles.statusCardActiveWarning]}>
                <Ionicons name="time-outline" size={26} color={computedStatus === 'expiringSoon' ? colors.warning : colors.textMuted} />
                <Text style={[styles.statusLabel, computedStatus === 'expiringSoon' && { color: colors.warning, fontWeight: '700' }]}>Bientôt expiré</Text>
              </View>

              <View style={[styles.statusCard, computedStatus === 'expired' && styles.statusCardActiveDanger]}>
                <MaterialCommunityIcons name="file-cancel-outline" size={26} color={computedStatus === 'expired' ? colors.danger : colors.textMuted} />
                <Text style={[styles.statusLabel, computedStatus === 'expired' && { color: colors.danger, fontWeight: '700' }]}>Expiré</Text>
              </View>

              <View style={[styles.statusCard, !computedStatus && styles.statusCardActiveMuted]}>
                <Ionicons name="remove-circle-outline" size={26} color={!computedStatus ? colors.textSecondary : colors.textMuted} />
                <Text style={[styles.statusLabel, !computedStatus && { color: colors.textSecondary, fontWeight: '700' }]}>Non applicable</Text>
              </View>
            </View>
          </>
        ) : (
          <View style={styles.noExpirationNotice}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.success} />
            <Text style={styles.noExpirationNoticeText}>
              Ce document est permanent (sans date d'expiration).
            </Text>
          </View>
        )}
      </View>

      {/* Fichier du document */}
      <View style={styles.group}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionIconWrap}>
            <Ionicons name="document-attach-outline" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Fichier du document</Text>
        </View>
        <AttachmentPlaceholder
          label=""
          placeholderValue="Document PDF à ajouter"
          value={fileName}
          onPermissionRequired={onPermissionRequired}
          onChange={(name, path) => {
            setFileName(name);
            setFilePath(path);
          }}
        />
      </View>

      <View style={styles.formActions}>
        <AppButton
          loading={saving}
          onPress={() => void submit()}
          title={initial ? 'Enregistrer les modifications' : 'Enregistrer le document'}
          leftIcon={<Ionicons name="checkmark-circle-outline" size={20} color={colors.white} />}
        />
        <AppButton
          disabled={saving}
          onPress={onCancel}
          title="Annuler"
          variant="outline"
        />
      </View>

      {/* Vehicle Modal */}
      <Modal visible={vehicleModalVisible} transparent animationType="fade" onRequestClose={() => setVehicleModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setVehicleModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choisir un véhicule</Text>
            <ScrollView style={styles.modalScroll}>
              {vehicles.map((v) => (
                <Pressable
                  key={v.id}
                  style={[styles.modalItem, v.id === vehicleId && styles.modalItemSelected]}
                  onPress={() => {
                    setVehicleId(v.id);
                    setVehicleModalVisible(false);
                    // Check if current type is valid for new vehicle
                    const newAvailable = getDocumentTypesForVehicleType(v.type);
                    const newVehicleUsedTypes = new Set(
                      allDocuments
                        .filter((doc) => doc.vehicleId === v.id)
                        .map((doc) => doc.type),
                    );
                    if (
                      type &&
                      (!newAvailable.some((dt) => dt.name === type) ||
                        newVehicleUsedTypes.has(type))
                    ) {
                      setType('');
                      setExpirationDate('');
                    }
                  }}
                >
                  <View style={styles.modalVehicleRow}>
                    <Image source={getVehicleImage(v.type)} style={styles.modalVehicleThumb} resizeMode="contain" />
                    <View style={styles.modalVehicleTexts}>
                      <Text style={[styles.modalItemText, v.id === vehicleId && styles.modalItemTextSelected]}>
                        {vehicleName(v.brand, v.model)}
                      </Text>
                      {v.licensePlate ? (
                        <Text style={styles.modalVehiclePlate}>{v.licensePlate}</Text>
                      ) : null}
                    </View>
                  </View>
                  {v.id === vehicleId && (
                    <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>

      {/* Type Modal */}
      <Modal visible={typeModalVisible} transparent animationType="fade" onRequestClose={() => setTypeModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setTypeModalVisible(false)}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Type de document</Text>
            <ScrollView style={styles.modalScroll}>
              {availableDocTypes.map((t) => (
                <Pressable
                  key={t.id}
                  style={styles.modalItem}
                  onPress={() => {
                    setType(t.name);
                    if (!t.requiresExpirationDate) {
                      setExpirationDate('N/A');
                    } else if (expirationDate === 'N/A') {
                      setExpirationDate('');
                    }
                    setTypeModalVisible(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalItemText}>{t.name}</Text>
                    {!t.requiresExpirationDate && (
                      <Text style={styles.noExpirationBadge}>Permanent (Sans expiration)</Text>
                    )}
                  </View>
                  {type === t.name && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  stepContainer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  group: {
    gap: spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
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
    color: colors.text,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  vehicleImage: {
    width: 48,
    height: 48,
  },
  vehicleInfo: {
    flex: 1,
    gap: 4,
  },
  vehicleTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  vehiclePlateRow: {
    alignItems: 'flex-start',
  },
  label: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginTop: spacing.xs,
  },
  required: {
    color: colors.danger,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    height: 48,
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.input,
    borderWidth: 1.5,
    borderColor: colors.transparent,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: typography.sizes.body,
    color: colors.text,
  },
  dropdownPlaceholder: {
    color: colors.textSecondary,
  },
  errorBorder: {
    borderColor: colors.danger,
  },
  error: {
    fontSize: typography.sizes.caption,
    color: colors.danger,
    marginTop: -spacing.xs,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  statusCard: {
    width: '48%',
    padding: spacing.md,
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1.5,
    borderColor: colors.transparent,
  },
  statusCardActiveUpToDate: {
    backgroundColor: '#ECFDF5',
    borderColor: colors.success,
  },
  statusCardActiveWarning: {
    backgroundColor: '#FFFBEB',
    borderColor: colors.warning,
  },
  statusCardActiveDanger: {
    backgroundColor: '#FEF2F2',
    borderColor: colors.danger,
  },
  statusCardActiveMuted: {
    backgroundColor: colors.backgroundSubtle,
    borderColor: colors.border,
  },
  statusLabel: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  noExpirationNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    padding: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.xs,
  },
  noExpirationNoticeText: {
    fontSize: typography.sizes.caption,
    color: '#065F46',
    fontWeight: typography.weights.medium,
    flex: 1,
  },
  noExpirationBadge: {
    fontSize: 11,
    color: colors.success,
    fontWeight: '600',
    marginTop: 2,
  },
  formActions: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderRadius: radii.xl,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  modalScroll: {
    maxHeight: 300,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalItemSelected: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm,
    borderRadius: radii.md,
    borderBottomColor: 'transparent',
  },
  modalVehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  modalVehicleThumb: {
    width: 40,
    height: 40,
  },
  modalVehicleTexts: {
    flex: 1,
    gap: 2,
  },
  modalItemText: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
    color: colors.text,
  },
  modalItemTextSelected: {
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  modalVehiclePlate: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
});
