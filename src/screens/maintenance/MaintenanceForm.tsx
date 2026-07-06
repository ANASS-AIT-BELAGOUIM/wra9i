import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppInput,
  DateInput,
  VehiclePicker,
} from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { MaintenanceRecord, Vehicle } from '@/types/models';
import { isValidDateOrder } from '@/utils/date';

const maintenanceTypes = [
  'Vidange',
  'Freins',
  'Pneus',
  'Batterie',
  'Révision générale',
  'Autre',
] as const;

export type MaintenanceFormValues = Omit<
  MaintenanceRecord,
  'id' | 'createdAt' | 'updatedAt'
>;

type Props = {
  initial?: MaintenanceRecord;
  initialVehicleId?: string;
  onCancel: () => void;
  onSubmit: (values: MaintenanceFormValues) => Promise<void>;
  vehicles: Vehicle[];
};

export function MaintenanceForm({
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
  const [date, setDate] = useState(initial?.date ?? '');
  const [mileage, setMileage] = useState(initial?.mileage?.toString() ?? '');
  const [cost, setCost] = useState(initial?.cost?.toString() ?? '');
  const [garage, setGarage] = useState(initial?.garage ?? '');
  const [nextDate, setNextDate] = useState(initial?.nextMaintenanceDate ?? '');
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsedMileage = mileage ? Number(mileage) : undefined;
  const parsedCost = cost ? Number(cost) : undefined;
  const mileageInvalid =
    parsedMileage !== undefined &&
    (!Number.isFinite(parsedMileage) || parsedMileage < 0);
  const costInvalid =
    parsedCost !== undefined && (!Number.isFinite(parsedCost) || parsedCost < 0);
  const nextDateInvalid = Boolean(date && nextDate && !isValidDateOrder(date, nextDate));

  const submit = async () => {
    setSubmitted(true);
    if (
      !vehicleId ||
      !type ||
      !date ||
      mileageInvalid ||
      costInvalid ||
      nextDateInvalid
    ) {
      return;
    }
    setSaving(true);
    try {
      await onSubmit({
        vehicleId,
        type,
        date,
        mileage: parsedMileage,
        cost: parsedCost,
        garage: garage.trim() || undefined,
        nextMaintenanceDate: nextDate || undefined,
        notes: notes.trim() || undefined,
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
      <Text style={styles.label}>
        Type d’entretien <Text style={styles.required}>*</Text>
      </Text>
      <View style={styles.options}>
        {maintenanceTypes.map((option) => {
          const selected = option === type;
          return (
            <Pressable
              key={option}
              onPress={() => setType(option)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {submitted && !type ? (
        <Text style={styles.error}>Choisissez un type d’entretien.</Text>
      ) : null}
      <DateInput
        error={submitted && !date ? 'La date est obligatoire.' : undefined}
        label="Date"
        onChange={setDate}
        required
        value={date}
      />
      <View style={styles.row}>
        <AppInput
          containerStyle={styles.half}
          error={submitted && mileageInvalid ? 'Valeur invalide.' : undefined}
          keyboardType="number-pad"
          label="Kilométrage (optionnel)"
          onChangeText={setMileage}
          value={mileage}
        />
        <AppInput
          containerStyle={styles.half}
          error={submitted && costInvalid ? 'Valeur invalide.' : undefined}
          keyboardType="decimal-pad"
          label="Coût en DH (optionnel)"
          onChangeText={setCost}
          value={cost}
        />
      </View>
      <AppInput
        label="Garage (optionnel)"
        onChangeText={setGarage}
        value={garage}
      />
      <DateInput
        error={
          submitted && nextDateInvalid
            ? 'La prochaine date doit être postérieure.'
            : undefined
        }
        label="Prochain entretien (optionnel)"
        onChange={setNextDate}
        value={nextDate}
      />
      <AppInput
        label="Notes (optionnel)"
        maxLength={500}
        multiline
        onChangeText={setNotes}
        value={notes}
      />
      <AppButton
        loading={saving}
        onPress={() => void submit()}
        title={initial ? 'Enregistrer les modifications' : 'Ajouter l’entretien'}
      />
      <AppButton
        disabled={saving}
        onPress={onCancel}
        title="Annuler"
        variant="ghost"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.md,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  required: {
    color: colors.danger,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
});
