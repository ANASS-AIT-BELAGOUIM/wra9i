import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppInput,
  DateInput,
  VehiclePicker,
} from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { Expense, Vehicle } from '@/types/models';

const categories = [
  'Carburant',
  'Entretien',
  'Assurance',
  'Visite technique',
  'Taxes',
  'Stationnement',
  'Réparations',
  'Autre',
] as const;

export type ExpenseFormValues = Omit<
  Expense,
  'id' | 'createdAt' | 'updatedAt'
>;

type Props = {
  initial?: Expense;
  initialVehicleId?: string;
  onCancel: () => void;
  onSubmit: (values: ExpenseFormValues) => Promise<void>;
  vehicles: Vehicle[];
};

export function ExpenseForm({
  initial,
  initialVehicleId,
  onCancel,
  onSubmit,
  vehicles,
}: Props) {
  const [vehicleId, setVehicleId] = useState(
    initial?.vehicleId ?? initialVehicleId ?? vehicles[0]?.id ?? '',
  );
  const [category, setCategory] = useState(initial?.category ?? '');
  const [amount, setAmount] = useState(initial?.amount.toString() ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [title, setTitle] = useState(initial?.title ?? '');
  const [paymentMethod, setPaymentMethod] = useState(
    initial?.paymentMethod ?? '',
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsedAmount = Number(amount.replace(',', '.'));
  const amountInvalid = !Number.isFinite(parsedAmount) || parsedAmount <= 0;

  const submit = async () => {
    setSubmitted(true);
    if (!vehicleId || !category || !date || amountInvalid) return;
    setSaving(true);
    try {
      await onSubmit({
        vehicleId,
        category,
        amount: parsedAmount,
        date,
        title: title.trim() || undefined,
        paymentMethod: paymentMethod.trim() || undefined,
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
          Catégorie <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.options}>
          {categories.map((option) => {
            const selected = option === category;
            return (
              <Pressable
                key={option}
                onPress={() => setCategory(option)}
                style={({ pressed }) => [
                  styles.option,
                  selected && styles.optionSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {submitted && !category ? (
          <Text style={styles.error}>Choisissez une catégorie.</Text>
        ) : null}
      </View>
      <AppInput
        error={submitted && amountInvalid ? 'Saisissez un montant supérieur à zéro.' : undefined}
        keyboardType="decimal-pad"
        label="Montant (DH)"
        onChangeText={setAmount}
        placeholder="0.00"
        required
        value={amount}
      />
      <DateInput
        error={submitted && !date ? 'La date est obligatoire.' : undefined}
        label="Date"
        onChange={setDate}
        required
        value={date}
      />
      <AppInput
        label="Titre (optionnel)"
        maxLength={100}
        onChangeText={setTitle}
        placeholder="Ex. Plein complet"
        value={title}
      />
      <AppInput
        label="Mode de paiement (optionnel)"
        onChangeText={setPaymentMethod}
        placeholder="Espèces, carte bancaire…"
        value={paymentMethod}
      />
      <AppInput
        label="Notes (optionnel)"
        maxLength={500}
        multiline
        onChangeText={setNotes}
        placeholder="Informations additionnelles"
        value={notes}
      />
      <View style={styles.formActions}>
        <AppButton
          loading={saving}
          onPress={() => void submit()}
          title={initial ? 'Enregistrer les modifications' : 'Ajouter la dépense'}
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
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: 2,
  },
  option: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1.5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  formActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
