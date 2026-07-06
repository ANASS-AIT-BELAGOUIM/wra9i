import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppInput } from '@/components';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type SelectKey = 'brand' | 'model' | 'year' | 'energy';
type Props = NativeStackScreenProps<RootStackParamList, 'AddVehicle'>;

const YEAR_OPTIONS = {
  year: Array.from(
    { length: new Date().getFullYear() + 2 - 1900 },
    (_, index) => `${new Date().getFullYear() + 1 - index}`,
  ),
};

const ENERGY_OPTIONS: Record<VehicleType, string[]> = {
  Voiture: ['Diesel', 'Essence', 'Hybride', 'Électrique'],
  Taxi: ['Diesel', 'Essence', 'Hybride', 'Électrique'],
  Camion: ['Diesel', 'Électrique', 'GNV'],
  Moto: ['Essence', 'Électrique'],
};

const CAR_MODELS: Record<string, string[]> = {
  Audi: ['A1', 'A3', 'A4', 'Q2', 'Q3', 'Q5'],
  BMW: ['Série 1', 'Série 3', 'Série 5', 'X1', 'X3', 'X5'],
  Citroën: ['C3', 'C4', 'C4 Cactus', 'C5 Aircross', 'Berlingo'],
  Dacia: ['Duster', 'Logan', 'Sandero', 'Lodgy', 'Dokker'],
  Fiat: ['500', 'Panda', 'Tipo', 'Doblo', 'Fiorino'],
  Ford: ['Fiesta', 'Focus', 'Kuga', 'Puma', 'Ranger'],
  Hyundai: ['i10', 'i20', 'i30', 'Accent', 'Tucson', 'Santa Fe'],
  Jeep: ['Renegade', 'Compass', 'Cherokee', 'Wrangler'],
  Kia: ['Picanto', 'Rio', 'Ceed', 'Sportage', 'Sorento'],
  Mercedes: ['Classe A', 'Classe C', 'Classe E', 'GLA', 'GLC'],
  Nissan: ['Micra', 'Juke', 'Qashqai', 'X-Trail', 'Navara'],
  Opel: ['Corsa', 'Astra', 'Mokka', 'Crossland', 'Combo'],
  Peugeot: ['208', '308', '2008', '3008', '5008', 'Partner'],
  Renault: ['Clio', 'Mégane', 'Captur', 'Kadjar', 'Kangoo', 'Express'],
  Seat: ['Ibiza', 'Leon', 'Arona', 'Ateca'],
  Škoda: ['Fabia', 'Octavia', 'Kamiq', 'Karoq', 'Kodiaq'],
  Toyota: ['Yaris', 'Corolla', 'C-HR', 'RAV4', 'Land Cruiser', 'Hilux'],
  Volkswagen: ['Polo', 'Golf', 'T-Roc', 'Tiguan', 'Caddy', 'Passat'],
  Volvo: ['V40', 'S60', 'XC40', 'XC60', 'XC90'],
};

const VEHICLE_CATALOG: Record<VehicleType, Record<string, string[]>> = {
  Voiture: CAR_MODELS,
  Taxi: CAR_MODELS,
  Moto: {
    BMW: ['G 310 R', 'F 750 GS', 'F 900 R', 'R 1250 GS'],
    Honda: ['CB125F', 'CB500F', 'CB650R', 'Africa Twin', 'Forza 350'],
    Kawasaki: ['Z400', 'Z650', 'Ninja 400', 'Versys 650'],
    KTM: ['Duke 125', 'Duke 390', '790 Adventure'],
    Suzuki: ['GSX-S125', 'SV650', 'V-Strom 650', 'Burgman 400'],
    Yamaha: ['MT-03', 'MT-07', 'Ténéré 700', 'XMAX 300', 'NMAX 125'],
  },
  Camion: {
    DAF: ['LF', 'CF', 'XF'],
    Iveco: ['Eurocargo', 'S-Way', 'T-Way'],
    MAN: ['TGL', 'TGM', 'TGX'],
    Mercedes: ['Atego', 'Actros', 'Arocs'],
    Renault: ['D Wide', 'T High', 'K'],
    Scania: ['Série P', 'Série R', 'Série S'],
    Volvo: ['FL', 'FM', 'FH'],
  },
};

const OTHER_OPTION = 'Autre';

export function AddVehicleScreen({ navigation, route }: Props) {
  const { addVehicle } = useVehicle();
  const { vehicleType: type } = route.params;
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [year, setYear] = useState('');
  const [energy, setEnergy] = useState('');
  const [registration, setRegistration] = useState('');
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [taxiLicense, setTaxiLicense] = useState('');
  const [maxWeight, setMaxWeight] = useState('');
  const [engineCapacity, setEngineCapacity] = useState('');
  const [activeSelect, setActiveSelect] = useState<SelectKey | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const resolvedBrand = brand === OTHER_OPTION ? customBrand.trim() : brand;
  const resolvedModel = model === OTHER_OPTION ? customModel.trim() : model;

  const selectConfig = useMemo(
    () => ({
      brand: { label: 'Marque', value: brand, setValue: setBrand },
      model: { label: 'Modèle', value: model, setValue: setModel },
      year: { label: 'Année', value: year, setValue: setYear },
      energy: { label: 'Énergie', value: energy, setValue: setEnergy },
    }),
    [brand, energy, model, year],
  );

  const close = () => navigation.navigate('MainTabs', { screen: 'Dashboard' });

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Accès à la galerie refusé',
        'Autorisez l’accès à la galerie pour choisir une photo du véhicule.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ['images'],
      quality: 0.8,
      base64: true,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      if (result.assets[0].base64) {
        setImageUri(`data:image/jpeg;base64,${result.assets[0].base64}`);
      } else {
        setImageUri(result.assets[0].uri);
      }
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Accès à la caméra refusé',
        'Autorisez l’accès à la caméra pour prendre une photo du véhicule.',
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setImageUri(result.assets[0].uri);
    }
  };

  const openSelect = (key: SelectKey) => {
    if (key === 'model' && !brand) {
      return;
    }

    setSearchQuery('');
    setActiveSelect(key);
  };

  const availableOptions = useMemo(() => {
    if (!activeSelect) {
      return [];
    }

    let options: string[];
    const catalog = VEHICLE_CATALOG[type];

    if (activeSelect === 'brand') {
      options = [...Object.keys(catalog), OTHER_OPTION];
    } else if (activeSelect === 'model') {
      options =
        brand === OTHER_OPTION
          ? [OTHER_OPTION]
          : [...(catalog[brand] ?? []), OTHER_OPTION];
    } else if (activeSelect === 'energy') {
      options = ENERGY_OPTIONS[type];
    } else {
      options = YEAR_OPTIONS.year;
    }

    const query = searchQuery.trim().toLocaleLowerCase('fr');

    return query
      ? options.filter((option) => option.toLocaleLowerCase('fr').includes(query))
      : options;
  }, [activeSelect, brand, searchQuery, type]);

  const handleSubmit = () => {
    setSubmitted(true);

    const missingTypeSpecificField =
      (type === 'Taxi' && !taxiLicense.trim()) ||
      (type === 'Camion' && !maxWeight.trim()) ||
      (type === 'Moto' && !engineCapacity.trim());

    if (
      !resolvedBrand ||
      !resolvedModel ||
      !year ||
      !energy ||
      !registration.trim() ||
      missingTypeSpecificField
    ) {
      return;
    }

    const vehicleId = addVehicle({
      brand: resolvedBrand,
      engineCapacity: type === 'Moto' ? engineCapacity.trim() : undefined,
      energy,
      imageUri,
      maxWeight: type === 'Camion' ? maxWeight.trim() : undefined,
      model: resolvedModel,
      registration: registration.trim().toUpperCase(),
      taxiLicense: type === 'Taxi' ? taxiLicense.trim().toUpperCase() : undefined,
      type,
      year,
    });
    navigation.replace('VehicleAdded', { vehicleId });
  };

  const chooseOption = (option: string) => {
    if (!activeSelect) {
      return;
    }

    if (activeSelect === 'brand') {
      setBrand(option);
      setModel(option === OTHER_OPTION ? OTHER_OPTION : '');
      setCustomBrand('');
      setCustomModel('');
    } else if (activeSelect === 'model') {
      setModel(option);
      setCustomModel('');
    } else {
      selectConfig[activeSelect].setValue(option);
    }

    setSearchQuery('');
    setActiveSelect(null);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="arrow-back"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Ajouter un véhicule</Text>
        <HeaderButton accessibilityLabel="Fermer" icon="close" onPress={close} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <SectionHeader
            description={`Veuillez renseigner les informations de votre ${type.toLowerCase()}`}
            icon={getTypeIcon(type)}
            title="Informations du véhicule"
          />

          <Pressable
            accessibilityLabel={`Type sélectionné : ${type}. Modifier`}
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.selectedType,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.selectedTypeIcon}>
              <Ionicons color={colors.primary} name={getTypeIcon(type)} size={26} />
            </View>
            <View style={styles.selectedTypeCopy}>
              <Text style={styles.selectedTypeLabel}>Type sélectionné</Text>
              <Text style={styles.selectedTypeValue}>{type}</Text>
            </View>
            <Text style={styles.changeType}>Modifier</Text>
          </Pressable>

          <SelectField
            error={submitted && !resolvedBrand}
            icon="diamond-outline"
            label="Marque *"
            onPress={() => openSelect('brand')}
            placeholder="Sélectionner"
            value={brand}
          />
          {brand === OTHER_OPTION ? (
            <AppInput
              autoCapitalize="words"
              error={
                submitted && !customBrand.trim()
                  ? 'Veuillez saisir la marque.'
                  : undefined
              }
              inputContainerStyle={styles.customInput}
              onChangeText={setCustomBrand}
              placeholder="Saisir la marque"
              value={customBrand}
            />
          ) : null}

          <SelectField
            disabled={!brand}
            error={submitted && !resolvedModel}
            label="Modèle *"
            onPress={() => openSelect('model')}
            placeholder={brand ? 'Sélectionner' : "Choisir d'abord la marque"}
            value={model}
          />
          {model === OTHER_OPTION ? (
            <AppInput
              autoCapitalize="words"
              error={
                submitted && !customModel.trim()
                  ? 'Veuillez saisir le modèle.'
                  : undefined
              }
              inputContainerStyle={styles.customInput}
              onChangeText={setCustomModel}
              placeholder="Saisir le modèle"
              value={customModel}
            />
          ) : null}

          <SelectField
            error={submitted && !year}
            icon="calendar-outline"
            label="Année *"
            onPress={() => openSelect('year')}
            placeholder="Sélectionner"
            value={year}
          />

          <SelectField
            error={submitted && !energy}
            icon="flash-outline"
            label="Énergie *"
            onPress={() => openSelect('energy')}
            placeholder="Sélectionner"
            value={energy}
          />

          <AppInput
            autoCapitalize="characters"
            error={
              submitted && !registration.trim()
                ? "L'immatriculation est obligatoire."
                : undefined
            }
            inputContainerStyle={styles.inputContainer}
            label="Immatriculation *"
            leftAccessory={
              <View style={styles.registrationBadge}>
                <Text style={styles.badgeStar}>✶</Text>
                <Text style={styles.badgeText}>MA</Text>
              </View>
            }
            onChangeText={setRegistration}
            placeholder="12345  |  11  |  33"
            value={registration}
          />

          {type === 'Taxi' ? (
            <AppInput
              autoCapitalize="characters"
              error={
                submitted && !taxiLicense.trim()
                  ? "Le numéro d'agrément est obligatoire."
                  : undefined
              }
              inputContainerStyle={styles.inputContainer}
              label="Numéro d'agrément taxi *"
              leftAccessory={
                <Ionicons color="#6E83A8" name="id-card-outline" size={24} />
              }
              onChangeText={setTaxiLicense}
              placeholder="Ex. TAXI-12345"
              value={taxiLicense}
            />
          ) : null}

          {type === 'Camion' ? (
            <AppInput
              error={
                submitted && !maxWeight.trim()
                  ? 'Le poids autorisé est obligatoire.'
                  : undefined
              }
              inputContainerStyle={styles.inputContainer}
              keyboardType="number-pad"
              label="Poids total autorisé *"
              leftAccessory={
                <Ionicons color="#6E83A8" name="scale-outline" size={24} />
              }
              onChangeText={setMaxWeight}
              placeholder="Ex. 19 000"
              rightAccessory={<Text style={styles.inputUnit}>kg</Text>}
              value={maxWeight}
            />
          ) : null}

          {type === 'Moto' ? (
            <AppInput
              error={
                submitted && !engineCapacity.trim()
                  ? 'La cylindrée est obligatoire.'
                  : undefined
              }
              inputContainerStyle={styles.inputContainer}
              keyboardType="number-pad"
              label="Cylindrée *"
              leftAccessory={
                <Ionicons color="#6E83A8" name="speedometer-outline" size={24} />
              }
              onChangeText={setEngineCapacity}
              placeholder="Ex. 650"
              rightAccessory={<Text style={styles.inputUnit}>cm³</Text>}
              value={engineCapacity}
            />
          ) : null}

          <View style={styles.photoSection}>
            <View style={styles.photoHeading}>
              <Text style={styles.photoLabel}>Photo du véhicule</Text>
              <View style={styles.optionalBadge}>
                <Text style={styles.optionalText}>Optionnel</Text>
              </View>
            </View>

            {imageUri ? (
              <View style={styles.photoPreview}>
                <Image
                  accessibilityLabel="Photo sélectionnée du véhicule"
                  resizeMode="cover"
                  source={{ uri: imageUri }}
                  style={styles.photo}
                />
                <Pressable
                  accessibilityLabel="Supprimer la photo"
                  accessibilityRole="button"
                  onPress={() => setImageUri(undefined)}
                  style={({ pressed }) => [
                    styles.removePhoto,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons color={colors.white} name="trash-outline" size={20} />
                </Pressable>
              </View>
            ) : (
              <View style={styles.photoPlaceholder}>
                <View style={styles.photoPlaceholderIcon}>
                  <Ionicons color={colors.primary} name="image-outline" size={32} />
                </View>
                <Text style={styles.photoPlaceholderTitle}>
                  Ajoutez une photo de votre véhicule
                </Text>
                <Text style={styles.photoPlaceholderText}>
                  Vous pouvez continuer sans ajouter de photo.
                </Text>
              </View>
            )}

            <View style={styles.photoActions}>
              <PhotoAction
                icon="images-outline"
                label={imageUri ? 'Changer' : 'Galerie'}
                onPress={() => void pickFromGallery()}
              />
              {Platform.OS !== 'web' ? (
                <PhotoAction
                  icon="camera-outline"
                  label="Caméra"
                  onPress={() => void takePhoto()}
                />
              ) : null}
            </View>
          </View>

          <AppButton
            leftIcon={<Ionicons color={colors.white} name="document-text-outline" size={22} />}
            onPress={handleSubmit}
            size="large"
            style={styles.submitButton}
            title="Enregistrer et continuer"
          />
          <AppButton
            onPress={close}
            size="large"
            style={styles.cancelButton}
            title="Annuler"
            variant="outline"
          />
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal
        animationType="fade"
        onRequestClose={() => setActiveSelect(null)}
        transparent
        visible={activeSelect !== null}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveSelect(null)}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {activeSelect ? selectConfig[activeSelect].label : ''}
            </Text>
            {activeSelect === 'brand' ||
            activeSelect === 'model' ||
            activeSelect === 'year' ? (
              <View style={styles.searchBox}>
                <Ionicons color="#6E83A8" name="search-outline" size={21} />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType={activeSelect === 'year' ? 'number-pad' : 'default'}
                  onChangeText={setSearchQuery}
                  placeholder={
                    activeSelect === 'brand'
                      ? 'Rechercher une marque'
                      : activeSelect === 'model'
                        ? 'Rechercher un modèle'
                        : 'Rechercher une année'
                  }
                  placeholderTextColor="#94A6C3"
                  style={styles.searchInput}
                  value={searchQuery}
                />
                {searchQuery ? (
                  <Pressable
                    accessibilityLabel="Effacer la recherche"
                    hitSlop={8}
                    onPress={() => setSearchQuery('')}
                  >
                    <Ionicons color="#6E83A8" name="close-circle" size={20} />
                  </Pressable>
                ) : null}
              </View>
            ) : null}
            <ScrollView showsVerticalScrollIndicator={false}>
              {activeSelect ? (
                availableOptions.length ? (
                  availableOptions.map((option) => {
                    const selected = selectConfig[activeSelect].value === option;

                    return (
                      <Pressable
                        key={option}
                        onPress={() => chooseOption(option)}
                        style={({ pressed }) => [
                          styles.option,
                          selected && styles.optionSelected,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Text
                          style={[styles.optionText, selected && styles.optionTextSelected]}
                        >
                          {option}
                        </Text>
                        {selected ? (
                          <Ionicons color={colors.primary} name="checkmark" size={22} />
                        ) : null}
                      </Pressable>
                    );
                  })
                ) : (
                  <Text style={styles.emptySearch}>Aucun résultat trouvé.</Text>
                )
              ) : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function PhotoAction({
  icon,
  label,
  onPress,
}: {
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.photoAction, pressed && styles.pressed]}
    >
      <Ionicons color={colors.primary} name={icon} size={21} />
      <Text style={styles.photoActionText}>{label}</Text>
    </Pressable>
  );
}

function getTypeIcon(type: VehicleType): IoniconName {
  if (type === 'Taxi') return 'car';
  if (type === 'Camion') return 'bus';
  if (type === 'Moto') return 'bicycle';
  return 'car-sport';
}

type HeaderButtonProps = {
  accessibilityLabel: string;
  icon: IoniconName;
  onPress: () => void;
};

function HeaderButton({ accessibilityLabel, icon, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={28} />
    </Pressable>
  );
}

type SectionHeaderProps = {
  description: string;
  icon: IoniconName;
  title: string;
};

function SectionHeader({ description, icon, title }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons color={colors.primary} name={icon} size={27} />
      </View>
      <View style={styles.sectionCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.sectionDescription}>{description}</Text>
      </View>
    </View>
  );
}

type SelectFieldProps = {
  disabled?: boolean;
  error?: boolean;
  icon?: IoniconName;
  label: string;
  onPress: () => void;
  placeholder?: string;
  value: string;
};

function SelectField({
  disabled,
  error,
  icon,
  label,
  onPress,
  placeholder = 'Sélectionner',
  value,
}: SelectFieldProps) {
  return (
    <View style={styles.selectWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityLabel={`${label}, ${value || placeholder}`}
        accessibilityRole="button"
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }) => [
          styles.selectField,
          error && styles.fieldError,
          disabled && styles.fieldDisabled,
          pressed && styles.pressed,
        ]}
      >
        {icon ? <Ionicons color="#6E83A8" name={icon} size={23} /> : null}
        <Text style={[styles.selectValue, !value && styles.placeholder]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <Ionicons color={colors.text} name="chevron-down" size={22} />
      </Pressable>
      {error ? <Text style={styles.errorText}>Ce champ est obligatoire.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EEF3FA',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.sm,
    textAlign: 'center',
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    gap: spacing.mdLg,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginTop: spacing.md,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  sectionCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  sectionDescription: {
    color: '#7187A8',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  selectedType: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: '#D7E7FF',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    padding: spacing.md,
  },
  selectedTypeIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  selectedTypeCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  selectedTypeLabel: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  selectedTypeValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  changeType: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  selectWrapper: {
    gap: spacing.sm,
  },
  fieldLabel: {
    color: '#526D94',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  selectField: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 58,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  selectValue: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  placeholder: {
    color: '#94A6C3',
    fontWeight: typography.weights.regular,
  },
  inputContainer: {
    borderColor: '#DDE6F4',
    minHeight: 58,
    ...shadows.soft,
  },
  inputUnit: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  photoSection: {
    gap: spacing.mdSm,
    marginTop: spacing.xs,
  },
  photoHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  photoLabel: {
    color: '#526D94',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  optionalBadge: {
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  optionalText: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  photoPreview: {
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 210,
    overflow: 'hidden',
    position: 'relative',
  },
  photo: {
    height: '100%',
    width: '100%',
  },
  removePhoto: {
    alignItems: 'center',
    backgroundColor: 'rgba(229, 72, 77, 0.92)',
    borderRadius: radii.round,
    height: 42,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.mdSm,
    top: spacing.mdSm,
    width: 42,
  },
  photoPlaceholder: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderColor: '#C9D7EA',
    borderRadius: radii.md,
    borderStyle: 'dashed',
    borderWidth: 1.5,
    gap: spacing.sm,
    minHeight: 170,
    justifyContent: 'center',
    padding: spacing.md,
  },
  photoPlaceholderIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  photoPlaceholderTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  photoPlaceholderText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  photoAction: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderColor: '#D7E7FF',
    borderRadius: radii.sm,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  photoActionText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  customInput: {
    borderColor: '#DDE6F4',
    marginTop: spacing.sm,
    minHeight: 52,
  },
  registrationBadge: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    marginLeft: -spacing.md,
    marginRight: spacing.mdSm,
    minWidth: 52,
  },
  badgeStar: {
    color: '#FFD36A',
    fontSize: 15,
    lineHeight: 16,
  },
  badgeText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: typography.weights.semibold,
  },
  fieldError: {
    borderColor: colors.danger,
  },
  fieldDisabled: {
    backgroundColor: colors.backgroundSubtle,
    opacity: 0.7,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
  },
  submitButton: {
    borderRadius: radii.sm,
    marginTop: spacing.md,
    ...shadows.card,
  },
  cancelButton: {
    borderRadius: radii.sm,
    marginTop: -spacing.sm,
  },
  modalBackdrop: {
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '70%',
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
    paddingTop: spacing.mdSm,
  },
  modalHandle: {
    alignSelf: 'center',
    backgroundColor: '#D7E0EC',
    borderRadius: radii.round,
    height: 5,
    marginBottom: spacing.md,
    width: 52,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
  },
  emptySearch: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.xl,
    textAlign: 'center',
  },
  option: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: spacing.mdSm,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
  },
  optionText: {
    color: colors.text,
    fontSize: typography.sizes.body,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.72,
  },
});
