import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppInput,
  AttachmentPlaceholder,
  DateInput,
  VehiclePicker,
} from '@/components';
import type { DocumentInput } from '@/services/appDataService';
import { colors, radii, spacing, typography } from '@/theme';
import type { Vehicle, VehicleDocument } from '@/types/models';
import { getDocumentStatus } from '@/utils/date';

const documentTypes = [
  'Assurance',
  'Carte grise',
  'Visite technique',
  'Autorisation de conduite',
  'Permis de transport',
  'Vignette',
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
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [fileName, setFileName] = useState(initial?.fileName);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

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
        notes: notes.trim() || undefined,
        fileName,
        filePath: initial?.filePath,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <VehiclePicker
        error={submitted && !vehicleId ? 'Choisissez un véhicule.' : undefined}
        onChange={setVehicleId}
        value={vehicleId}
        vehicles={vehicles}
      />
      
      <View style={styles.group}>
        <Text style={styles.label}>
          Type de document <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.types}>
          {documentTypes.map((option) => {
            const selected = option === type;
            return (
              <Pressable
                key={option}
                onPress={() => setType(option)}
                style={({ pressed }) => [
                  styles.typeOption,
                  selected && styles.typeOptionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[styles.typeText, selected && styles.typeTextSelected]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {submitted && !type ? (
          <Text style={styles.error}>Choisissez un type de document.</Text>
        ) : null}
      </View>

      <AppInput
        label="Numéro (optionnel)"
        onChangeText={setNumber}
        placeholder="Ex. POL-123456"
        value={number}
      />
      
      <AppInput
        label="Émetteur (optionnel)"
        onChangeText={setIssuer}
        placeholder="Ex. AXA Assurance"
        value={issuer}
      />
      
      <DateInput
        error={
          submitted && !expirationDate
            ? 'La date d’expiration est obligatoire.'
            : undefined
        }
        label="Date d’expiration"
        onChange={setExpirationDate}
        required
        value={expirationDate}
      />
      
      {expirationDate ? (
        <AppCard variant="flat" style={styles.statusPreview}>
          <Ionicons color={colors.primary} name="information-circle" size={20} />
          <Text style={styles.statusText}>
            Statut calculé automatiquement :{' '}
            <Text style={styles.statusBold}>
              {getStatusLabel(getDocumentStatus(expirationDate))}
            </Text>
          </Text>
        </AppCard>
      ) : null}
      
      <AppInput
        label="Notes (optionnel)"
        maxLength={500}
        multiline
        onChangeText={setNotes}
        placeholder="Informations utiles sur ce document"
        value={notes}
      />
      
      <AttachmentPlaceholder
        label="Repère PDF (optionnel)"
        description="Le MVP conserve seulement un repère local, sans OCR ni cloud."
        placeholderValue="Document PDF à ajouter"
        value={fileName}
        onChange={setFileName}
      />

      <View style={styles.formActions}>
        <AppButton
          loading={saving}
          onPress={() => void submit()}
          title={initial ? 'Enregistrer les modifications' : 'Ajouter le document'}
        />
        <AppButton
          disabled={saving}
          onPress={onCancel}
          title="Annuler"
          variant="ghost"
        />
      </View>
    </View>
  );
}

function getStatusLabel(status: ReturnType<typeof getDocumentStatus>) {
  if (status === 'expired') return 'expiré';
  if (status === 'expiringSoon') return 'expire bientôt';
  return 'à jour';
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  group: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  required: {
    color: colors.danger,
  },
  types: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  typeOption: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  typeOptionSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  typeText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  typeTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  statusPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
  },
  statusText: {
    color: colors.text,
    fontSize: typography.sizes.small,
    flex: 1,
  },
  statusBold: {
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  formActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
