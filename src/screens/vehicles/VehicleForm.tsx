import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppInput, StepProgress } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { Vehicle, VehicleType } from '@/types/models';
import { vehicleTypeLabels } from '@/utils/vehicle';

export type VehicleFormValues = Omit<
  Vehicle,
  'id' | 'createdAt' | 'updatedAt'
>;

type VehicleFormProps = {
  initial?: Vehicle;
  onCancel: () => void;
  onSubmit: (values: VehicleFormValues) => Promise<void>;
  type: VehicleType;
  isAddMode?: boolean;
  headerComponent?: React.ReactNode;
};

export function VehicleForm({
  initial,
  onCancel,
  onSubmit,
  type,
  isAddMode,
  headerComponent,
}: VehicleFormProps) {
  const [brand, setBrand] = useState(initial?.brand ?? '');
  const [model, setModel] = useState(initial?.model ?? '');
  const [licensePlate, setLicensePlate] = useState(initial?.licensePlate ?? '');
  const [year, setYear] = useState(initial?.year?.toString() ?? '');
  const [fuelType, setFuelType] = useState(initial?.fuelType ?? '');
  const [color, setColor] = useState(initial?.color ?? '');
  const [vin, setVin] = useState(initial?.vin ?? '');
  const [currentMileage, setCurrentMileage] = useState(
    initial?.currentMileage?.toString() ?? '',
  );
  const [notes, setNotes] = useState(initial?.notes ?? '');
  const [photo, setPhoto] = useState(initial?.photo);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const parsedYear = year ? Number(year) : undefined;
  const parsedMileage = currentMileage ? Number(currentMileage) : undefined;
  const yearInvalid =
    parsedYear !== undefined &&
    (!Number.isInteger(parsedYear) ||
      parsedYear < 1900 ||
      parsedYear > new Date().getFullYear() + 1);
  const mileageInvalid =
    parsedMileage !== undefined &&
    (!Number.isFinite(parsedMileage) || parsedMileage < 0);

  const submit = async () => {
    setSubmitted(true);
    if (
      !brand.trim() ||
      !model.trim() ||
      !licensePlate.trim() ||
      yearInvalid ||
      mileageInvalid
    ) {
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        type,
        brand: brand.trim(),
        model: model.trim(),
        licensePlate: licensePlate.trim().toUpperCase(),
        year: parsedYear,
        fuelType: fuelType.trim() || undefined,
        color: color.trim() || undefined,
        vin: vin.trim() || undefined,
        currentMileage: parsedMileage,
        photo,
        notes: notes.trim() || undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {isAddMode && <StepProgress currentStep={2} totalSteps={5} />}
      {headerComponent}

      <View style={styles.formContainer}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionIconBlock}>
            <Ionicons name="car-sport" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Informations générales</Text>
        </View>

        <View style={styles.row}>
          <AppInput
            containerStyle={styles.half}
            label="Type de véhicule"
            value={vehicleTypeLabels[type]}
            editable={false}
            leftAccessory={<Ionicons name="car-sport-outline" size={18} color={colors.primary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
          <AppInput
            containerStyle={styles.half}
            error={submitted && !brand.trim() ? 'Requis' : undefined}
            label="Marque"
            onChangeText={setBrand}
            placeholder="Ex. Renault"
            required
            value={brand}
            leftAccessory={<Ionicons name="shield-checkmark-outline" size={18} color={colors.textSecondary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
        </View>

        <View style={styles.row}>
          <AppInput
            containerStyle={styles.half}
            error={submitted && !model.trim() ? 'Requis' : undefined}
            label="Modèle"
            onChangeText={setModel}
            placeholder="Ex. Clio"
            required
            value={model}
            leftAccessory={<Ionicons name="car-outline" size={18} color={colors.textSecondary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
          <AppInput
            containerStyle={styles.half}
            error={submitted && yearInvalid ? 'Invalide' : undefined}
            keyboardType="number-pad"
            label="Année"
            maxLength={4}
            onChangeText={setYear}
            placeholder="2019"
            required
            value={year}
            leftAccessory={<Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
        </View>

        <View style={styles.row}>
          <AppInput
            containerStyle={styles.half}
            label="Énergie"
            onChangeText={setFuelType}
            placeholder="Diesel"
            required
            value={fuelType}
            leftAccessory={<Ionicons name="water-outline" size={18} color={colors.textSecondary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
          <AppInput
            containerStyle={styles.half}
            label="Couleur (optionnel)"
            onChangeText={setColor}
            placeholder="Blanc"
            value={color}
            leftAccessory={<Ionicons name="color-palette-outline" size={18} color={colors.textSecondary} />}
            rightAccessory={<Ionicons name="chevron-down" size={18} color={colors.textSecondary} />}
          />
        </View>

        <View style={styles.sectionHeaderSpacing}>
          <View style={styles.sectionIconBlock}>
            <Ionicons name="reader" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Identification</Text>
        </View>

        <AppInput
          autoCapitalize="characters"
          error={
            submitted && !licensePlate.trim()
              ? 'L’immatriculation est obligatoire.'
              : undefined
          }
          label="Immatriculation"
          onChangeText={setLicensePlate}
          placeholder="Ex. 12345 | 11 | 33"
          required
          value={licensePlate}
          leftAccessory={
            <View style={styles.maBlock}>
              <Ionicons name="star" color="#C1272D" size={8} style={{ marginBottom: 2 }} />
              <Text style={styles.maText}>MA</Text>
            </View>
          }
        />

        <AppInput
          autoCapitalize="characters"
          label="Numéro de châssis (VIN)"
          onChangeText={setVin}
          placeholder="Ex. VF1..."
          value={vin}
          leftAccessory={<Ionicons name="barcode-outline" size={18} color={colors.textSecondary} />}
        />

        <AppInput
          error={submitted && mileageInvalid ? 'Invalide' : undefined}
          keyboardType="number-pad"
          label="Kilométrage actuel"
          onChangeText={setCurrentMileage}
          placeholder="58 500"
          required
          value={currentMileage}
          leftAccessory={<Ionicons name="speedometer-outline" size={18} color={colors.textSecondary} />}
          rightAccessory={<Text style={styles.kmSuffix}>km</Text>}
        />

        <View style={styles.sectionHeaderSpacing}>
          <View style={styles.sectionIconBlockOutlined}>
            <Ionicons name="shield-checkmark-outline" size={16} color={colors.primary} />
          </View>
          <Text style={styles.sectionTitle}>Informations supplémentaires (optionnel)</Text>
        </View>

        <AppInput
          label="Notes"
          maxLength={500}
          multiline
          onChangeText={setNotes}
          placeholder="Ajoutez des notes sur votre véhicule..."
          value={notes}
          leftAccessory={<Ionicons name="document-text-outline" size={18} color={colors.textSecondary} />}
        />

        <View style={styles.formActions}>
          <AppButton
            loading={saving}
            onPress={() => void submit()}
            title={initial ? 'Enregistrer les modifications' : 'Enregistrer et continuer'}
            leftIcon={<Ionicons name="document-text-outline" size={20} color={colors.white} />}
          />
          <AppButton
            disabled={saving}
            onPress={onCancel}
            title="Annuler"
            variant="outline"
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: spacing.xxl,
  },
  formContainer: {
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionHeaderSpacing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  sectionIconBlock: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionIconBlockOutlined: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  maBlock: {
    backgroundColor: '#0F52BA',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 2,
    width: 28,
  },
  maText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
  },
  kmSuffix: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  formActions: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
