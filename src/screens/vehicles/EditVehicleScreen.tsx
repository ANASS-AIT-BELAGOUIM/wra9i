import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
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
import { useVehicle, type Vehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditVehicle'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type SelectKey = 'type' | 'brand' | 'model' | 'year' | 'energy';

const TYPE_OPTIONS: VehicleType[] = ['Voiture', 'Taxi', 'Camion', 'Moto'];
const BRAND_OPTIONS = [
  'Audi',
  'BMW',
  'Citroën',
  'Dacia',
  'Fiat',
  'Ford',
  'Hyundai',
  'Kia',
  'Mercedes',
  'Nissan',
  'Peugeot',
  'Renault',
  'Toyota',
  'Volkswagen',
];
const ENERGY_OPTIONS = ['Diesel', 'Essence', 'Hybride', 'Électrique', 'GNV'];
const YEAR_OPTIONS = Array.from(
  { length: new Date().getFullYear() + 2 - 1900 },
  (_, index) => `${new Date().getFullYear() + 1 - index}`,
);

const vehicleImages: Record<VehicleType, number> = {
  Camion: require('../../assets/images/vehicle-type-truck-3d-v1.png'),
  Moto: require('../../assets/images/vehicle-type-moto-3d-v1.png'),
  Taxi: require('../../assets/images/vehicle-type-taxi-3d-v1.png'),
  Voiture: require('../../assets/images/vehicle-type-car-3d-v1.png'),
};

export function EditVehicleScreen({ navigation, route }: Props) {
  const { deleteVehicle, updateVehicle, vehicles } = useVehicle();
  const vehicle =
    vehicles.find((item) => item.id === route.params?.vehicleId) ?? vehicles[0];

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Ionicons color={colors.primary} name="car-sport-outline" size={48} />
          <Text style={styles.notFoundTitle}>Véhicule introuvable</Text>
          <AppButton
            onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
            title="Retour aux véhicules"
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <EditVehicleForm
      key={vehicle.id}
      navigation={navigation}
      onDelete={() => deleteVehicle(vehicle.id)}
      onUpdate={(updatedVehicle) => updateVehicle(vehicle.id, updatedVehicle)}
      vehicle={vehicle}
    />
  );
}

function EditVehicleForm({
  navigation,
  onDelete,
  onUpdate,
  vehicle,
}: {
  navigation: Props['navigation'];
  onDelete: () => void;
  onUpdate: (vehicle: Omit<Vehicle, 'id'>) => void;
  vehicle: Vehicle;
}) {
  const [type, setType] = useState<VehicleType>(vehicle.type);
  const [brand, setBrand] = useState(vehicle.brand);
  const [model, setModel] = useState(vehicle.model);
  const [year, setYear] = useState(vehicle.year ?? '');
  const [energy, setEnergy] = useState(vehicle.energy ?? '');
  const [imageUri, setImageUri] = useState(vehicle.imageUri);
  const [registration, setRegistration] = useState(vehicle.registration);
  const [activeSelect, setActiveSelect] = useState<SelectKey | null>(null);
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const selectValues: Record<SelectKey, string> = {
    brand,
    energy,
    model,
    type,
    year,
  };

  const availableOptions = useMemo(() => {
    let options: string[] = [];

    if (activeSelect === 'type') options = TYPE_OPTIONS;
    if (activeSelect === 'brand') options = uniqueOptions(brand, BRAND_OPTIONS);
    if (activeSelect === 'model') options = uniqueOptions(model, getModelOptions(brand));
    if (activeSelect === 'year') options = YEAR_OPTIONS;
    if (activeSelect === 'energy') options = uniqueOptions(energy, ENERGY_OPTIONS);

    const normalizedSearch = search.trim().toLocaleLowerCase('fr');
    return normalizedSearch
      ? options.filter((option) =>
          option.toLocaleLowerCase('fr').includes(normalizedSearch),
        )
      : options;
  }, [activeSelect, brand, energy, model, search]);

  const closeModal = () => {
    setActiveSelect(null);
    setSearch('');
  };

  const openSelect = (key: SelectKey) => {
    setSearch('');
    setActiveSelect(key);
  };

  const chooseOption = (option: string) => {
    if (activeSelect === 'type') setType(option as VehicleType);
    if (activeSelect === 'brand') {
      setBrand(option);
      if (option !== brand) setModel('');
    }
    if (activeSelect === 'model') setModel(option);
    if (activeSelect === 'year') setYear(option);
    if (activeSelect === 'energy') setEnergy(option);
    closeModal();
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Accès à la galerie refusé',
        'Autorisez l’accès à la galerie pour modifier la photo du véhicule.',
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

  const handleSave = () => {
    setSubmitted(true);
    if (!brand.trim() || !model.trim() || !year || !energy || !registration.trim()) {
      return;
    }

    onUpdate({
      ...vehicle,
      brand: brand.trim(),
      energy,
      imageUri,
      model: model.trim(),
      registration: registration.trim().toUpperCase(),
      type,
      year,
    });
    navigation.replace('VehicleDetails', { vehicleId: vehicle.id });
  };

  const confirmDelete = () => {
    Alert.alert(
      'Supprimer ce véhicule ?',
      'Toutes les informations associées à ce véhicule seront supprimées.',
      [
        { style: 'cancel', text: 'Annuler' },
        {
          onPress: () => {
            onDelete();
            navigation.navigate('MainTabs', { screen: 'Vehicles' });
          },
          style: 'destructive',
          text: 'Supprimer',
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="arrow-back"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Modifier un véhicule</Text>
        <HeaderButton
          accessibilityLabel="Supprimer le véhicule"
          danger
          icon="trash-outline"
          onPress={confirmDelete}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <VehicleSummary
              imageUri={imageUri}
              onPickImage={() => void pickFromGallery()}
              vehicle={{ ...vehicle, brand, model, registration, type }}
            />

            <SectionTitle icon="car-sport-outline" title="Informations générales" />
            <View style={styles.fieldGrid}>
              <SelectField
                icon={getTypeIcon(type)}
                label="Type de véhicule"
                onPress={() => openSelect('type')}
                value={type}
              />
              <SelectField
                error={submitted && !brand.trim()}
                icon="diamond-outline"
                label="Marque *"
                onPress={() => openSelect('brand')}
                value={brand}
              />
              <SelectField
                error={submitted && !model.trim()}
                icon="car-outline"
                label="Modèle *"
                onPress={() => openSelect('model')}
                value={model}
              />
              <SelectField
                error={submitted && !year}
                icon="calendar-outline"
                label="Année *"
                onPress={() => openSelect('year')}
                value={year}
              />
              <SelectField
                error={submitted && !energy}
                icon="flash-outline"
                label="Énergie *"
                onPress={() => openSelect('energy')}
                value={energy}
              />
            </View>

            <SectionTitle icon="id-card-outline" title="Identification" />
            <AppInput
              autoCapitalize="characters"
              error={
                submitted && !registration.trim()
                  ? "L'immatriculation est obligatoire."
                  : undefined
              }
              inputContainerStyle={styles.inputContainer}
              label="Immatriculation *"
              leftAccessory={<RegistrationBadge />}
              onChangeText={setRegistration}
              placeholder="12345  |  11  |  33"
              value={registration}
            />

            <AppButton
              leftIcon={
                <Ionicons color={colors.white} name="document-text-outline" size={22} />
              }
              onPress={handleSave}
              size="large"
              style={styles.saveButton}
              title="Enregistrer les modifications"
            />
            <AppButton
              onPress={() => navigation.goBack()}
              size="large"
              style={styles.cancelButton}
              title="Annuler"
              variant="outline"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <EditTabBar
        onAdd={() => navigation.navigate('ChooseVehicleType')}
        onDashboard={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
        onDocuments={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
        onProfile={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
        onVehicles={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
      />

      <Modal
        animationType="fade"
        onRequestClose={closeModal}
        transparent
        visible={activeSelect !== null}
      >
        <Pressable onPress={closeModal} style={styles.modalBackdrop}>
          <Pressable onPress={() => undefined} style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>{getSelectTitle(activeSelect)}</Text>
            {(activeSelect === 'brand' ||
              activeSelect === 'model' ||
              activeSelect === 'year') && (
              <View style={styles.searchBox}>
                <Ionicons color="#5874A3" name="search-outline" size={21} />
                <TextInput
                  onChangeText={setSearch}
                  placeholder="Rechercher..."
                  placeholderTextColor="#94A6C3"
                  style={styles.searchInput}
                  value={search}
                />
              </View>
            )}
            <ScrollView showsVerticalScrollIndicator={false}>
              {availableOptions.map((option) => {
                const selected = activeSelect
                  ? selectValues[activeSelect] === option
                  : false;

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
                      style={[
                        styles.optionText,
                        selected && styles.optionTextSelected,
                      ]}
                    >
                      {option}
                    </Text>
                    {selected ? (
                      <Ionicons color={colors.primary} name="checkmark" size={22} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function VehicleSummary({
  imageUri,
  onPickImage,
  vehicle,
}: {
  imageUri?: string;
  onPickImage: () => void;
  vehicle: Vehicle;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryImageWrap}>
        <Image
          resizeMode={imageUri ? 'cover' : 'contain'}
          source={
            imageUri ? { uri: imageUri } : vehicleImages[vehicle.type]
          }
          style={styles.summaryImage}
        />
        <Pressable
          accessibilityLabel="Modifier la photo du véhicule"
          accessibilityRole="button"
          onPress={onPickImage}
          style={({ pressed }) => [
            styles.changePhotoButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.white} name="camera-outline" size={20} />
        </Pressable>
      </View>
      <View style={styles.summaryCopy}>
        <Text numberOfLines={2} style={styles.vehicleName}>
          {vehicle.brand} {vehicle.model}
        </Text>
        <View style={styles.plate}>
          <RegistrationBadge />
          <Text numberOfLines={1} style={styles.plateText}>
            {vehicle.registration}
          </Text>
        </View>
        <View style={styles.activePill}>
          <View style={styles.activeDot} />
          <Text style={styles.activeText}>Actif</Text>
        </View>
      </View>
    </View>
  );
}

function SectionTitle({ icon, title }: { icon: IoniconName; title: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionIcon}>
        <Ionicons color={colors.primary} name={icon} size={22} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

function SelectField({
  error,
  icon,
  label,
  onPress,
  placeholder = 'Sélectionner',
  value,
}: {
  error?: boolean;
  icon: IoniconName;
  label: string;
  onPress: () => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <View style={styles.selectWrapper}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.selectField,
          error && styles.fieldError,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons color="#5874A3" name={icon} size={21} />
        <Text
          numberOfLines={1}
          style={[styles.selectValue, !value && styles.placeholder]}
        >
          {value || placeholder}
        </Text>
        <Ionicons color="#496795" name="chevron-down" size={20} />
      </Pressable>
    </View>
  );
}

function RegistrationBadge() {
  return (
    <View style={styles.registrationBadge}>
      <Text style={styles.badgeStar}>✦</Text>
      <Text style={styles.badgeText}>MA</Text>
    </View>
  );
}

function HeaderButton({
  accessibilityLabel,
  danger = false,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  danger?: boolean;
  icon: IoniconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={danger ? colors.danger : colors.text} name={icon} size={26} />
    </Pressable>
  );
}

function EditTabBar({
  onAdd,
  onDashboard,
  onDocuments,
  onProfile,
  onVehicles,
}: {
  onAdd: () => void;
  onDashboard: () => void;
  onDocuments: () => void;
  onProfile: () => void;
  onVehicles: () => void;
}) {
  return (
    <View style={styles.tabBar}>
      <TabItem icon="home-outline" label="Accueil" onPress={onDashboard} />
      <TabItem active icon="car-sport" label="Véhicules" onPress={onVehicles} />
      <Pressable onPress={onAdd} style={styles.addTab}>
        <View style={styles.addButton}>
          <Ionicons color={colors.white} name="add" size={36} />
        </View>
        <Text style={styles.tabLabel}>Ajouter</Text>
      </Pressable>
      <TabItem
        icon="document-text-outline"
        label="Documents"
        onPress={onDocuments}
      />
      <TabItem icon="person-outline" label="Profil" onPress={onProfile} />
    </View>
  );
}

function TabItem({
  active = false,
  icon,
  label,
  onPress,
}: {
  active?: boolean;
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  const color = active ? colors.primary : '#8799B7';
  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      <Ionicons color={color} name={icon} size={23} />
      <Text style={[styles.tabLabel, active && styles.activeTabLabel]}>{label}</Text>
    </Pressable>
  );
}

function getTypeIcon(type: VehicleType): IoniconName {
  if (type === 'Moto') return 'bicycle-outline';
  if (type === 'Camion') return 'bus-outline';
  return 'car-sport-outline';
}

function getSelectTitle(key: SelectKey | null) {
  return {
    brand: 'Choisir une marque',
    energy: 'Choisir une énergie',
    model: 'Choisir un modèle',
    type: 'Choisir le type',
    year: 'Choisir une année',
  }[key ?? 'type'];
}

function uniqueOptions(current: string, options: string[]) {
  return current && !options.includes(current) ? [current, ...options] : options;
}

function getModelOptions(brand: string) {
  const models: Record<string, string[]> = {
    BMW: ['Série 1', 'Série 3', 'Série 5', 'X1', 'X3', 'X5'],
    Dacia: ['Duster', 'Logan', 'Sandero', 'Lodgy', 'Dokker'],
    Hyundai: ['i10', 'i20', 'i30', 'Accent', 'Tucson'],
    Mercedes: ['Classe A', 'Classe C', 'Classe E', 'GLA', 'GLC'],
    Peugeot: ['208', '308', '2008', '3008', '5008'],
    Renault: ['Clio', 'Mégane', 'Captur', 'Kadjar', 'Kangoo'],
    Toyota: ['Yaris', 'Corolla', 'C-HR', 'RAV4', 'Hilux'],
    Volkswagen: ['Polo', 'Golf', 'T-Roc', 'Tiguan', 'Passat'],
  };
  return models[brand] ?? [];
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.white, flex: 1 },
  keyboardView: { flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  scrollContent: { paddingBottom: spacing.lg },
  content: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 760,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 190,
    padding: spacing.md,
    ...shadows.soft,
  },
  summaryImageWrap: {
    aspectRatio: 1.2,
    backgroundColor: '#F0F5FF',
    borderRadius: radii.round,
    overflow: 'hidden',
    position: 'relative',
    width: '42%',
  },
  summaryImage: { height: '100%', width: '100%' },
  changePhotoButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    bottom: spacing.sm,
    height: 40,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.sm,
    width: 40,
    ...shadows.soft,
  },
  summaryCopy: { alignItems: 'flex-start', flex: 1, gap: spacing.mdSm },
  vehicleName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  plate: {
    alignItems: 'stretch',
    borderColor: '#D4DFF0',
    borderRadius: radii.xs,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 48,
    overflow: 'hidden',
  },
  plateText: {
    alignSelf: 'center',
    color: '#102D61',
    flexShrink: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.mdSm,
  },
  registrationBadge: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    marginRight: spacing.sm,
    minWidth: 48,
  },
  badgeStar: { color: '#FFD36A', fontSize: 13, lineHeight: 13 },
  badgeText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: typography.weights.bold,
  },
  activePill: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: radii.xs,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
  },
  activeDot: {
    backgroundColor: colors.success,
    borderRadius: radii.round,
    height: 11,
    width: 11,
  },
  activeText: {
    color: colors.success,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginTop: spacing.sm,
  },
  sectionIcon: {
    alignItems: 'center',
    backgroundColor: '#F0F5FF',
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  sectionTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  fieldGrid: { gap: spacing.md },
  selectWrapper: { gap: spacing.sm, width: '100%' },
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
    gap: spacing.sm,
    minHeight: 58,
    paddingHorizontal: spacing.mdSm,
    ...shadows.soft,
  },
  selectValue: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  placeholder: { color: '#94A6C3', fontWeight: typography.weights.regular },
  fieldError: { borderColor: colors.danger },
  inputContainer: { borderColor: '#DDE6F4', minHeight: 58, ...shadows.soft },
  saveButton: { borderRadius: radii.sm, marginTop: spacing.md, ...shadows.card },
  cancelButton: { borderRadius: radii.sm },
  tabBar: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: '#EEF2F7',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 78,
    paddingBottom: spacing.xs,
    ...shadows.soft,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    color: '#8799B7',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  activeTabLabel: { color: colors.primary },
  addTab: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 5,
    height: 60,
    justifyContent: 'center',
    marginTop: -22,
    width: 60,
    ...shadows.floating,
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
  },
  option: {
    alignItems: 'center',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: spacing.md,
  },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionText: { color: colors.text, fontSize: typography.sizes.body },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  notFound: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  pressed: { opacity: 0.72 },
});
