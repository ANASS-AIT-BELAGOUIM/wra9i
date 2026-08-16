import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Image } from 'react-native';

import {
  AppButton,
  AppInput,
  AppSelect,
  AppSearchableSelect,
  LicensePlateInput,
  StepProgress,
} from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { Vehicle, VehicleType } from '@/types/models';
import { vehicleTypeLabels } from '@/utils/vehicle';
import { vehicleTypeOptions } from '@/screens/vehicles/ChooseVehicleTypeScreen';
import {
  getBrandsForType,
  getFuelTypesForType,
  getModelsForBrand,
  vehicleYears,
} from '@/utils/vehicleData';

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
  const [photo, setPhoto] = useState(initial?.photo);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedOption = vehicleTypeOptions.find((o) => o.type === type);

  const parsedYear = year ? Number(year) : undefined;

  // License plate validation
  // Expect format like "12345 | A | 33" -> must have 3 parts filled
  const licenseParts = licensePlate.split(' | ');
  const isLicenseValid =
    licenseParts.length === 3 &&
    licenseParts[0].length > 0 &&
    licenseParts[1].length > 0 &&
    licenseParts[2].length > 0;

  const handleBrandChange = (newBrand: string) => {
    setBrand(newBrand);
    setModel(''); // Reset model when brand changes
  };

  const submit = async () => {
    setSubmitted(true);
    if (
      !brand.trim() ||
      !model.trim() ||
      !licensePlate.trim() ||
      !isLicenseValid ||
      !year ||
      !fuelType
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
        photo,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {isAddMode && <StepProgress currentStep={2} totalSteps={2} />}
      {headerComponent}

      <View style={styles.formContainer}>
        {isAddMode ? (
          <>
            {/* ADD MODE LAYOUT */}
            <View style={styles.addSectionHeader}>
              <View style={styles.addSectionIconBlock}>
                <Ionicons name="car-sport" size={24} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.addSectionTitle}>Informations du véhicule</Text>
                <Text style={styles.addSectionSubtitle}>Veuillez renseigner les informations de votre véhicule</Text>
              </View>
            </View>

            <Text style={styles.selectedTypeLabel}>Type de véhicule</Text>
            {selectedOption && (
              <View style={styles.selectedTypeCard}>
                <View style={[styles.typeIconCircle, { backgroundColor: selectedOption.bgColor }]}>
                  <Image source={selectedOption.image} style={styles.typeImage} />
                </View>
                <View style={styles.typeCopy}>
                  <Text style={styles.typeTitle}>{vehicleTypeLabels[type]}</Text>
                  <Text style={styles.typeDescription}>{selectedOption.description}</Text>
                </View>
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              </View>
            )}

            <AppSearchableSelect
              error={submitted && !brand.trim() ? 'Requis' : undefined}
              label="Marque *"
              value={brand}
              onChange={handleBrandChange}
              options={getBrandsForType(type)}
              placeholder="Sélectionner"
              searchPlaceholder="Rechercher une marque..."
              leftAccessory={<Ionicons name="shield-checkmark-outline" size={18} color={colors.textSecondary} />}
            />
            <AppSearchableSelect
              error={submitted && !model.trim() ? 'Requis' : undefined}
              label="Modèle *"
              value={model}
              onChange={setModel}
              options={getModelsForBrand(brand)}
              placeholder="Sélectionner"
              searchPlaceholder="Rechercher un modèle..."
              disabled={!brand}
              leftAccessory={<Ionicons name="car-outline" size={18} color={colors.textSecondary} />}
            />

            <AppSelect
              error={submitted && !year ? 'Requis' : undefined}
              label="Année *"
              value={year}
              onChange={setYear}
              options={vehicleYears}
              placeholder="Sélectionner"
              leftAccessory={<Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />}
            />
            <AppSelect
              error={submitted && !fuelType ? 'Requis' : undefined}
              label="Énergie *"
              value={fuelType}
              onChange={setFuelType}
              options={getFuelTypesForType(type)}
              placeholder="Sélectionner"
              leftAccessory={<Ionicons name="water-outline" size={18} color={colors.textSecondary} />}
            />

            <LicensePlateInput
              error={
                submitted && !isLicenseValid
                  ? 'Veuillez saisir une immatriculation complète.'
                  : undefined
              }
              label="Immatriculation *"
              value={licensePlate}
              onChange={setLicensePlate}
            />
          </>
        ) : (
          <>
            {/* EDIT MODE LAYOUT */}
            <View style={styles.editSectionHeader}>
              <Ionicons name="car-sport" size={20} color={colors.primary} />
              <Text style={styles.editSectionTitle}>Informations générales</Text>
            </View>

            <Text style={styles.selectedTypeLabel}>Type de véhicule</Text>
            {selectedOption && (
              <View style={styles.selectedTypeCard}>
                <View style={[styles.typeIconCircle, { backgroundColor: selectedOption.bgColor }]}>
                  <Image source={selectedOption.image} style={styles.typeImage} />
                </View>
                <View style={styles.typeCopy}>
                  <Text style={styles.typeTitle}>{vehicleTypeLabels[type]}</Text>
                  <Text style={styles.typeDescription}>{selectedOption.description}</Text>
                </View>
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
              </View>
            )}
            <AppSearchableSelect
              error={submitted && !brand.trim() ? 'Requis' : undefined}
              label="Marque *"
              value={brand}
              onChange={handleBrandChange}
              options={getBrandsForType(type)}
              placeholder="Sélectionner"
              searchPlaceholder="Rechercher une marque..."
              leftAccessory={<Ionicons name="shield-checkmark-outline" size={18} color={colors.textSecondary} />}
            />

            <AppSearchableSelect
              error={submitted && !model.trim() ? 'Requis' : undefined}
              label="Modèle *"
              value={model}
              onChange={setModel}
              options={getModelsForBrand(brand)}
              placeholder="Sélectionner"
              searchPlaceholder="Rechercher un modèle..."
              disabled={!brand}
              leftAccessory={<Ionicons name="car-outline" size={18} color={colors.textSecondary} />}
            />
            <AppSelect
              error={submitted && !year ? 'Requis' : undefined}
              label="Année *"
              value={year}
              onChange={setYear}
              options={vehicleYears}
              placeholder="Sélectionner"
              leftAccessory={<Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />}
            />

            <AppSelect
              error={submitted && !fuelType ? 'Requis' : undefined}
              label="Énergie *"
              value={fuelType}
              onChange={setFuelType}
              options={getFuelTypesForType(type)}
              placeholder="Sélectionner"
              leftAccessory={<Ionicons name="water-outline" size={18} color={colors.textSecondary} />}
            />

            <View style={styles.editSectionHeaderSpacing}>
              <Ionicons name="reader" size={20} color={colors.primary} />
              <Text style={styles.editSectionTitle}>Identification</Text>
            </View>

            <LicensePlateInput
              error={
                submitted && !isLicenseValid
                  ? 'Veuillez saisir une immatriculation complète.'
                  : undefined
              }
              label="Immatriculation *"
              value={licensePlate}
              onChange={setLicensePlate}
            />
          </>
        )}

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
  addSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  addSectionIconBlock: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F0F6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSectionIconBlockOutlined: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  addSectionSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  selectedTypeLabel: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    marginBottom: -spacing.sm,
  },
  selectedTypeCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    borderRadius: radii.xl,
    padding: 16,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  typeIconCircle: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 60,
    justifyContent: 'center',
    width: 60,
    overflow: 'hidden',
  },
  typeImage: {
    width: 54,
    height: 54,
    resizeMode: 'contain',
    right: 2,
  },
  typeCopy: {
    flex: 1,
    gap: 2,
  },
  typeTitle: {
    color: '#0D2B45',
    fontSize: 16,
    fontWeight: typography.weights.bold,
  },
  typeDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 16,
  },
  editSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  editSectionHeaderSpacing: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  editSectionTitle: {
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
  kmSuffix: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  characterCount: {
    alignSelf: 'flex-end',
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    marginTop: -spacing.md,
  },
  formActions: {
    gap: spacing.md,
    marginTop: spacing.md,
  },
});
