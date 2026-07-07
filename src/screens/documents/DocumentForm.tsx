import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppInput, AttachmentPlaceholder, DateInput, LicensePlate, StepProgress } from '@/components';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { Vehicle, VehicleDocument, VehicleType } from '@/types/models';
import { getDocumentStatus } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

function getVehicleImage(type?: VehicleType) {
  switch (type) {
    case 'taxi':
      return require('@/assets/images/vehicle-type-taxi-3d-v1.png');
    case 'truck':
      return require('@/assets/images/vehicle-type-truck-3d-v1.png');
    case 'personal_car':
    default:
      return require('@/assets/images/vehicle-type-car-3d-v1.png');
  }
}

const documentTypes = [
  'Assurance',
  'Carte grise',
  'Visite technique',
  'Autorisation de circulation',
  'Permis de transport',
  'Taxe',
  'Autre',
] as const;

export type DocumentFormValues = DocumentInput;

type Props = {
  initial?: VehicleDocument;
  initialVehicleId?: string;
  onCancel: () => void;
  onSubmit: (values: DocumentFormValues) => Promise<void>;
  vehicles: Vehicle[];
};

export function DocumentForm({
  initial,
  initialVehicleId,
  onCancel,
  onSubmit,
  vehicles,
}: Props) {
  const [vehicleId, setVehicleId] = useState(
    initial?.vehicleId ?? initialVehicleId ?? vehicles[0]?.id ?? '',
  );
  const [type, setType] = useState(initial?.type ?? '');
  const [number, setNumber] = useState(initial?.number ?? '');
  const [issuer, setIssuer] = useState(initial?.issuer ?? '');
  const [expirationDate, setExpirationDate] = useState(
    initial?.expirationDate ?? '',
  );
  const [fileName, setFileName] = useState(initial?.fileName);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [typeModalVisible, setTypeModalVisible] = useState(false);

  const submit = async () => {
    setSubmitted(true);
    if (!vehicleId || !type || !expirationDate) return;
    setSaving(true);
    try {
      await onSubmit({
        vehicleId,
        type,
        number: number.trim() || undefined,
        issuer: issuer.trim() || undefined,
        expirationDate,
        fileName,
        filePath: initial?.filePath,
      });
    } finally {
      setSaving(false);
    }
  };

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);
  const computedStatus = expirationDate ? getDocumentStatus(expirationDate) : null;

  return (
    <View style={styles.form}>
      {!initial && (
        <View style={styles.stepContainer}>
          <StepProgress currentStep={1} totalSteps={4} />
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

        <View style={styles.row}>
          <View style={styles.flexHalf}>
            <AppInput
              label="Numéro du document"
              onChangeText={setNumber}
              placeholder="Ex: POL12345678"
              value={number}
              leftAccessory={<Ionicons name="barcode-outline" size={20} color={colors.textSecondary} />}
            />
          </View>
          <View style={styles.flexHalf}>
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
          </View>
        </View>

        <AppInput
          label="Émetteur"
          onChangeText={setIssuer}
          placeholder="Ex: AXA Assurance Maroc"
          value={issuer}
          leftAccessory={<Ionicons name="business-outline" size={20} color={colors.textSecondary} />}
        />

        <Text style={styles.label}>Statut</Text>
        <View style={styles.statusGrid}>
          <View style={[styles.statusCard, computedStatus === 'upToDate' && styles.statusCardActiveUpToDate]}>
            <Ionicons name="checkmark-circle-outline" size={32} color={computedStatus === 'upToDate' ? colors.success : colors.textMuted} />
            <Text style={[styles.statusLabel, computedStatus === 'upToDate' && { color: colors.text }]}>À jour</Text>
          </View>
          <View style={[styles.statusCard, computedStatus === 'expiringSoon' && styles.statusCardActiveWarning]}>
            <Ionicons name="time-outline" size={32} color={computedStatus === 'expiringSoon' ? colors.warning : colors.textMuted} />
            <Text style={[styles.statusLabel, computedStatus === 'expiringSoon' && { color: colors.text }]}>Bientôt expiré</Text>
          </View>
          <View style={[styles.statusCard, computedStatus === 'expired' && styles.statusCardActiveDanger]}>
            <MaterialCommunityIcons name="file-cancel-outline" size={32} color={computedStatus === 'expired' ? colors.danger : colors.textMuted} />
            <Text style={[styles.statusLabel, computedStatus === 'expired' && { color: colors.text }]}>Expiré</Text>
          </View>
          <View style={styles.statusCard}>
            <Ionicons name="remove-circle-outline" size={32} color={colors.textMuted} />
            <Text style={styles.statusLabel}>Non applicable</Text>
          </View>
        </View>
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
          onChange={setFileName}
        />
      </View>

      {/* Notes */}
      <View style={styles.group}>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionIconWrap}>
            <Ionicons name="document-text-outline" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Notes (optionnel)</Text>
        </View>
        <View style={styles.notesContainer}>
          <AppInput
            multiline
            placeholder="Ajoutez des notes sur ce document..."
            value=""
            onChangeText={() => {}}
            inputContainerStyle={styles.notesInput}
          />
          <Text style={styles.charCount}>0/200</Text>
        </View>
      </View>

      <View style={styles.formActions}>
        <AppButton
          loading={saving}
          onPress={() => void submit()}
          title={initial ? 'Enregistrer les modifications' : 'Suivant'}
          rightIcon={!initial ? <Ionicons name="arrow-forward" size={20} color={colors.white} /> : undefined}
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
                  style={styles.modalItem}
                  onPress={() => {
                    setVehicleId(v.id);
                    setVehicleModalVisible(false);
                  }}
                >
                  <Ionicons name="car-outline" size={20} color={colors.textSecondary} />
                  <Text style={styles.modalItemText}>
                    {vehicleName(v.brand, v.model)} ({v.licensePlate})
                  </Text>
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
              {documentTypes.map((t) => (
                <Pressable
                  key={t}
                  style={styles.modalItem}
                  onPress={() => {
                    setType(t);
                    setTypeModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{t}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

// Need to import MaterialCommunityIcons for the expired icon
import { MaterialCommunityIcons } from '@expo/vector-icons';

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
    color: colors.primary,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  required: {
    color: colors.danger,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    height: 48,
    backgroundColor: colors.surface,
  },
  dropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorBorder: {
    borderColor: colors.danger,
  },
  dropdownText: {
    fontSize: typography.sizes.body,
    color: colors.text,
  },
  dropdownPlaceholder: {
    color: colors.textMuted,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexHalf: {
    flex: 1,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.card,
    padding: spacing.md,
  },
  vehicleImage: {
    width: 80,
    height: 40,
    marginRight: spacing.md,
  },
  vehicleInfo: {
    flex: 1,
    gap: 4,
  },
  vehicleTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  vehiclePlateRow: {
    marginTop: 2,
  },
  statusGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  statusCardActiveUpToDate: {
    borderColor: colors.success,
    backgroundColor: '#f0fdf4',
  },
  statusCardActiveWarning: {
    borderColor: colors.warning,
    backgroundColor: '#fffbeb',
  },
  statusCardActiveDanger: {
    borderColor: colors.danger,
    backgroundColor: '#fef2f2',
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: typography.weights.medium,
    color: colors.textMuted,
    textAlign: 'center',
  },
  notesContainer: {
    position: 'relative',
  },
  notesInput: {
    backgroundColor: colors.white,
  },
  charCount: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    fontSize: 10,
    color: colors.textMuted,
  },
  formActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.lg,
    borderTopRightRadius: radii.lg,
    padding: spacing.lg,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  modalScroll: {
    maxHeight: 400,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  modalItemText: {
    fontSize: typography.sizes.body,
    color: colors.text,
  },
});
