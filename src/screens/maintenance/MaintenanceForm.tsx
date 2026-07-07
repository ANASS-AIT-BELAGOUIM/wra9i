import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import {
  AppButton,
  AppInput,
  ChoiceChips,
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
      <View style={styles.group}>
        <Text style={styles.label}>
          Type d’entretien <Text style={styles.required}>*</Text>
        </Text>
        <ChoiceChips
          label=""
          onChange={setType}
          options={maintenanceTypes as unknown as string[]}
          value={type}
        />
        {submitted && !type ? (
          <Text style={styles.error}>Choisissez un type d’entretien.</Text>
        ) : null}
      </View>
      <DateInput
        error={submitted && !date ? 'La date est obligatoire.' : undefined}
        label="Date d'opération"
        onChange={setDate}
        required
        value={date}
      />
      <View style={styles.row}>
        <AppInput
          containerStyle={styles.half}
          error={submitted && mileageInvalid ? 'Invalide' : undefined}
          keyboardType="number-pad"
          label="Kilométrage (opt.)"
          onChangeText={setMileage}
          placeholder="Ex. 85000"
          value={mileage}
          leftAccessory={<Ionicons name="speedometer-outline" size={20} color={colors.textSecondary} />}
        />
        <AppInput
          containerStyle={styles.half}
          error={submitted && costInvalid ? 'Invalide' : undefined}
          keyboardType="decimal-pad"
          label="Coût en DH (opt.)"
          onChangeText={setCost}
          placeholder="Ex. 450"
          value={cost}
          leftAccessory={<Ionicons name="cash-outline" size={20} color={colors.textSecondary} />}
        />
      </View>
      <AppInput
        label="Garage (optionnel)"
        onChangeText={setGarage}
        placeholder="Ex. Garage Riad"
        value={garage}
        leftAccessory={<Ionicons name="location-outline" size={20} color={colors.textSecondary} />}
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
        placeholder="Détails de l'opération"
        value={notes}
        leftAccessory={<Ionicons name="document-text-outline" size={20} color={colors.textSecondary} />}
      />
      <View style={styles.formActions}>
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
    </View>
  );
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
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  formActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
