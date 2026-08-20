import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppSearchableSelect,
  AppSelect,
  LicensePlateInput,
  StepProgress,
} from '@/components';
import { vehicleTypeOptions } from '@/screens/vehicles/ChooseVehicleTypeScreen';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type {
  PlateFormat,
  Vehicle,
  VehicleCategory,
  VehicleType,
} from '@/types/models';
import {
  formatLicensePlate,
  isValidLicensePlate,
  parseLicensePlate,
} from '@/utils/licensePlate';
import { getVehicleImage, vehicleTypeLabels } from '@/utils/vehicle';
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
  // Motorcycle category (Cyclomoteur vs Motocycle)
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>(
    initial?.vehicleCategory ?? (type === 'motorcycle' ? 'motocycle' : 'motocycle'),
  );

  // Derived plate format (strictly determined by vehicle type and category)
  const plateFormat: PlateFormat =
    type === 'motorcycle'
      ? vehicleCategory === 'cyclomoteur'
        ? 'cyclomoteur'
        : 'motocycle'
      : 'standard';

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

  // Format-aware license plate validation
  const isLicenseValid = isValidLicensePlate(licensePlate, plateFormat);

  const handleBrandChange = (newBrand: string) => {
    setBrand(newBrand);
    setModel(''); // Reset model when brand changes
  };

  const handleCategoryChange = (cat: VehicleCategory) => {
    if (cat === vehicleCategory) return;
    setVehicleCategory(cat);

    if (!licensePlate.trim()) {
      setLicensePlate('');
      return;
    }

    // Adapt the license plate without losing non-conflicting parts
    const nextFormat: PlateFormat = cat === 'cyclomoteur' ? 'cyclomoteur' : 'motocycle';
    const parsed = parseLicensePlate(licensePlate, nextFormat);
    if (cat === 'cyclomoteur') {
      // 2-part cyclomoteur format: Numéro | Code
      setLicensePlate(formatLicensePlate(parsed.number, null, parsed.province || undefined, 'cyclomoteur'));
    } else {
      // 3-part motocycle format: Numéro | Lettre | Code
      setLicensePlate(formatLicensePlate(parsed.number, parsed.letter || 'A', parsed.province || undefined, nextFormat));
    }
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

    const parsed = parseLicensePlate(licensePlate, plateFormat);

    setSaving(true);
    try {
      await onSubmit({
        type,
        vehicleCategory: type === 'motorcycle' ? vehicleCategory : undefined,
        plateFormat,
        plateNumber: parsed.number,
        plateLetter: plateFormat === 'cyclomoteur' ? null : parsed.letter || null,
        plateRegion: plateFormat === 'cyclomoteur' ? null : parsed.province || null,
        brand: brand.trim(),
        model: model.trim(),
        licensePlate: licensePlate.trim(),
        year: parsedYear,
        fuelType: fuelType.trim() || undefined,
        photo,
      });
    } finally {
      setSaving(false);
    }
  };

  const renderTypeCard = () => (
    <View style={styles.selectedTypeCard}>
      <View style={[styles.typeIconCircle, { backgroundColor: selectedOption?.bgColor ?? '#EFF6FF' }]}>
        <Image source={getVehicleImage(type)} style={styles.typeImage} />
      </View>
      <View style={styles.typeCopy}>
        <Text style={styles.typeTitle}>{vehicleTypeLabels[type]}</Text>
        <Text style={styles.typeDescription}>
          {type === 'motorcycle'
            ? vehicleCategory === 'cyclomoteur'
              ? 'Cyclomoteur (≤ 50 cm³)'
              : 'Motocycle (> 50 cm³)'
            : selectedOption?.description}
        </Text>
      </View>
      <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
    </View>
  );

  const renderMotorcycleCategorySelector = () => {
    if (type !== 'motorcycle') return null;

    return (
      <View style={styles.categoryContainer}>
        <Text style={styles.categoryLabel}>
          Catégorie de moto <Text style={styles.required}>*</Text>
        </Text>
        <View style={styles.categoryCardsRow}>
          <Pressable
            onPress={() => handleCategoryChange('cyclomoteur')}
            style={[
              styles.categoryCard,
              vehicleCategory === 'cyclomoteur' && styles.categoryCardSelected,
            ]}
          >
            <View style={styles.categoryCardHeader}>
              <View
                style={[
                  styles.categoryRadio,
                  vehicleCategory === 'cyclomoteur' && styles.categoryRadioSelected,
                ]}
              >
                {vehicleCategory === 'cyclomoteur' && <View style={styles.categoryRadioDot} />}
              </View>
              <Text
                style={[
                  styles.categoryCardTitle,
                  vehicleCategory === 'cyclomoteur' && styles.categoryCardTitleSelected,
                ]}
              >
                Cyclomoteur
              </Text>
            </View>
            <Text style={styles.categoryCardSubtitle}>≤ 50 cm³ (Plaque à numéro seul)</Text>
          </Pressable>

          <Pressable
            onPress={() => handleCategoryChange('motocycle')}
            style={[
              styles.categoryCard,
              vehicleCategory === 'motocycle' && styles.categoryCardSelected,
            ]}
          >
            <View style={styles.categoryCardHeader}>
              <View
                style={[
                  styles.categoryRadio,
                  vehicleCategory === 'motocycle' && styles.categoryRadioSelected,
                ]}
              >
                {vehicleCategory === 'motocycle' && <View style={styles.categoryRadioDot} />}
              </View>
              <Text
                style={[
                  styles.categoryCardTitle,
                  vehicleCategory === 'motocycle' && styles.categoryCardTitleSelected,
                ]}
              >
                Motocycle
              </Text>
            </View>
            <Text style={styles.categoryCardSubtitle}>{'>'} 50 cm³ (N° | Lettre | Code)</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {isAddMode && <StepProgress currentStep={2} totalSteps={2} />}
      {headerComponent}

      <View style={styles.formContainer}>
        {/* SECTION HEADER */}
        <View style={styles.addSectionHeader}>
          <View style={styles.addSectionIconBlock}>
            <Ionicons name="car-sport" size={24} color={colors.primary} />
          </View>
          <View>
            <Text style={styles.addSectionTitle}>
              {isAddMode ? 'Informations du véhicule' : 'Informations générales'}
            </Text>
            <Text style={styles.addSectionSubtitle}>
              {isAddMode
                ? 'Veuillez renseigner les informations de votre véhicule'
                : 'Mettez à jour les informations de votre véhicule'}
            </Text>
          </View>
        </View>

        {/* 1. VEHICLE TYPE & SUB-CATEGORY */}
        <Text style={styles.selectedTypeLabel}>Type de véhicule</Text>
        {renderTypeCard()}
        {renderMotorcycleCategorySelector()}

        {/* 2. MARQUE */}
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

        {/* 3. MODÈLE */}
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

        {/* 4. ANNÉE */}
        <AppSelect
          error={submitted && !year ? 'Requis' : undefined}
          label="Année *"
          value={year}
          onChange={setYear}
          options={vehicleYears}
          placeholder="Sélectionner"
          leftAccessory={<Ionicons name="calendar-outline" size={18} color={colors.textSecondary} />}
        />

        {/* 5. ÉNERGIE */}
        <AppSelect
          error={submitted && !fuelType ? 'Requis' : undefined}
          label="Énergie *"
          value={fuelType}
          onChange={setFuelType}
          options={getFuelTypesForType(type)}
          placeholder="Sélectionner"
          leftAccessory={<Ionicons name="water-outline" size={18} color={colors.textSecondary} />}
        />

        {/* 6. IMMATRICULATION (ADAPTED AUTOMATICALLY ACCORDING TO CATEGORY) */}
        {!isAddMode && (
          <View style={styles.editSectionHeaderSpacing}>
            <Ionicons name="reader" size={20} color={colors.primary} />
            <Text style={styles.editSectionTitle}>Identification</Text>
          </View>
        )}

        <LicensePlateInput
          error={
            submitted && !isLicenseValid
              ? plateFormat === 'cyclomoteur'
                ? 'Veuillez saisir le numéro d’immatriculation du cyclomoteur.'
                : 'Veuillez saisir une immatriculation complète.'
              : undefined
          }
          format={plateFormat}
          label="Immatriculation *"
          value={licensePlate}
          onChange={setLicensePlate}
        />

        {/* FORM ACTIONS */}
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
  categoryContainer: {
    gap: spacing.xs,
    marginTop: -spacing.xs,
  },
  categoryLabel: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  required: {
    color: colors.danger,
  },
  categoryCardsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  categoryCard: {
    flex: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    gap: 4,
  },
  categoryCardSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: colors.primary,
  },
  categoryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryRadio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryRadioSelected: {
    borderColor: colors.primary,
  },
  categoryRadioDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: colors.primary,
  },
  categoryCardTitle: {
    fontSize: 14,
    fontWeight: typography.weights.bold,
    color: '#334155',
  },
  categoryCardTitleSelected: {
    color: colors.primary,
  },
  categoryCardSubtitle: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 15,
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
