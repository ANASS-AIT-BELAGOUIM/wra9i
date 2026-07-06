import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppInput } from '@/components';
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
};

export function VehicleForm({
  initial,
  onCancel,
  onSubmit,
  type,
}: VehicleFormProps) {
  const [brand, setBrand] = useState(initial?.brand ?? '');
  const [model, setModel] = useState(initial?.model ?? '');
  const [licensePlate, setLicensePlate] = useState(initial?.licensePlate ?? '');
  const [year, setYear] = useState(initial?.year?.toString() ?? '');
  const [fuelType, setFuelType] = useState(initial?.fuelType ?? '');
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
      parsedYear > new Date().getFullYear());
  const mileageInvalid =
    parsedMileage !== undefined &&
    (!Number.isFinite(parsedMileage) || parsedMileage < 0);

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Accès refusé',
        'Autorisez l’accès à la galerie pour choisir une photo. Vous pouvez continuer sans photo.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ['images'],
      quality: 0.75,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setPhoto(result.assets[0].uri);
    }
  };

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
        currentMileage: parsedMileage,
        photo,
        notes: notes.trim() || undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.form}>
      <AppCard variant="outlined" style={styles.typeCard}>
        <Text style={styles.typeLabel}>Catégorie de véhicule</Text>
        <Text style={styles.typeValue}>{vehicleTypeLabels[type]}</Text>
      </AppCard>

      <AppInput
        error={submitted && !brand.trim() ? 'La marque est obligatoire.' : undefined}
        label="Marque"
        onChangeText={setBrand}
        placeholder="Ex. Dacia"
        required
        value={brand}
      />
      <AppInput
        error={submitted && !model.trim() ? 'Le modèle est obligatoire.' : undefined}
        label="Modèle"
        onChangeText={setModel}
        placeholder="Ex. Logan"
        required
        value={model}
      />
      <AppInput
        autoCapitalize="characters"
        error={
          submitted && !licensePlate.trim()
            ? 'L’immatriculation est obligatoire.'
            : undefined
        }
        label="Immatriculation"
        onChangeText={setLicensePlate}
        placeholder="Ex. 12345-A-6"
        required
        value={licensePlate}
      />
      <View style={styles.row}>
        <AppInput
          containerStyle={styles.half}
          error={submitted && yearInvalid ? 'Année invalide.' : undefined}
          keyboardType="number-pad"
          label="Année"
          maxLength={4}
          onChangeText={setYear}
          placeholder="2022"
          value={year}
        />
        <AppInput
          containerStyle={styles.half}
          label="Carburant"
          onChangeText={setFuelType}
          placeholder="Diesel"
          value={fuelType}
        />
      </View>
      <AppInput
        error={submitted && mileageInvalid ? 'Le kilométrage doit être positif.' : undefined}
        keyboardType="number-pad"
        label="Kilométrage"
        onChangeText={setCurrentMileage}
        placeholder="85000"
        value={currentMileage}
      />
      <AppInput
        label="Notes"
        maxLength={500}
        multiline
        onChangeText={setNotes}
        placeholder="Informations utiles sur ce véhicule"
        value={notes}
      />

      <AppCard style={[styles.photoCard, !photo && styles.photoCardDashed]} variant="outlined">
        {photo ? (
          <Image resizeMode="cover" source={{ uri: photo }} style={styles.photo} />
        ) : (
          <Text style={styles.photoHint}>Aucune photo ajoutée.</Text>
        )}
        <AppButton
          onPress={() => void pickPhoto()}
          title={photo ? 'Changer la photo' : 'Ajouter une photo'}
          variant="outline"
          size="small"
        />
      </AppCard>

      <View style={styles.formActions}>
        <AppButton
          loading={saving}
          onPress={() => void submit()}
          title={initial ? 'Enregistrer les modifications' : 'Ajouter le véhicule'}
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
  typeCard: {
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.backgroundSubtle,
    borderColor: 'rgba(13, 43, 69, 0.05)',
  },
  typeLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  typeValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  photoCard: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCardDashed: {
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.backgroundSubtle,
  },
  photo: {
    borderRadius: radii.sm,
    height: 180,
    width: '100%',
  },
  photoHint: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  formActions: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
});
