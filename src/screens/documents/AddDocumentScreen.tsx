import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { createElement, useState } from 'react';
import {
  Image,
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

import DateTimePicker from '@react-native-community/datetimepicker';

import { useNotifications } from '@/context/NotificationContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDocument'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TOTAL_STEPS = 2;
const NOTES_MAX = 200;

const vehicleImage = require('../../assets/images/vehicle-type-car-3d-v1.png');

const DOCUMENT_TYPES = [
  'Assurance',
  'Carte Grise',
  'Permis de conduire',
  'Vignette',
  'Visite Technique',
  "Facture d'entretien",
  'Autre',
];

type StatusOption = 'current' | 'soon' | 'expired' | 'na';

const statusOptions: {
  key: StatusOption;
  label: string;
  icon: IoniconName;
  color: string;
  soft: string;
}[] = [
  {
    key: 'current',
    label: 'À jour',
    icon: 'checkmark-circle-outline',
    color: colors.success,
    soft: colors.successSoft,
  },
  {
    key: 'soon',
    label: 'Bientôt expiré',
    icon: 'time-outline',
    color: '#F28C00',
    soft: colors.warningSoft,
  },
  {
    key: 'expired',
    label: 'Expiré',
    icon: 'document-text-outline',
    color: colors.danger,
    soft: colors.dangerSoft,
  },
  {
    key: 'na',
    label: 'Non applicable',
    icon: 'remove-circle-outline',
    color: '#8396B7',
    soft: '#F0F3F9',
  },
];

export function AddDocumentScreen({ navigation }: Props) {
  const { unreadCount } = useNotifications();
  const { vehicles } = useVehicle();
  const [step] = useState(1);
  const [selectedVehicleIndex, setSelectedVehicleIndex] = useState(0);
  const [title, setTitle] = useState('');
  const [number, setNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [issuer, setIssuer] = useState('');
  const [status, setStatus] = useState<StatusOption>('current');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());

  const validDate = expiryDate !== '';

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDateObj(selectedDate);
      setExpiryDate(formatLocalDate(selectedDate));
    }
  };

  const save = () => {
    setSubmitted(true);
    if (!title.trim() || !issuer.trim() || !number.trim() || !validDate || vehicles.length === 0) return;

    navigation.navigate('UploadPdf', {
      document: {
        expiryDate,
        issuer: issuer.trim(),
        number: number.trim().toUpperCase(),
        title: title.trim(),
      },
    });
  };

  const cycleVehicle = () => {
    if (vehicles.length > 1) {
      setSelectedVehicleIndex((prev) => (prev + 1) % vehicles.length);
    }
  };

  const activeVehicle = vehicles[selectedVehicleIndex];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      {/* ── Header ── */}
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="chevron-back-outline"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Ajouter document</Text>
        <View>
          <HeaderButton
            accessibilityLabel="Ouvrir les notifications"
            icon="notifications-outline"
            onPress={() => navigation.navigate('NotificationsList')}
          />
          {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
        </View>
      </View>

      {/* ── Progress Steps ── */}
      <View style={styles.progressContainer}>
        <View style={styles.progressRow}>
          {Array.from({ length: TOTAL_STEPS }, (_, i) => (
            <View
              key={i}
              style={[
                styles.progressSegment,
                i < step
                  ? styles.progressActive
                  : i === step
                    ? styles.progressCurrent
                    : styles.progressInactive,
              ]}
            />
          ))}
        </View>
        <Text style={styles.progressLabel}>
          Étape {step} sur {TOTAL_STEPS}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Vehicle Card ── */}
        <View style={styles.sectionRow}>
          <View style={styles.sectionIcon}>
            <Ionicons color={colors.primary} name="car-outline" size={18} />
          </View>
          <Text style={styles.sectionTitle}>Véhicule</Text>
        </View>

        {vehicles.length === 0 ? (
          <Pressable
            onPress={() => navigation.navigate('ChooseVehicleType')}
            style={({ pressed }) => [styles.emptyVehicleCard, pressed && styles.pressed]}
          >
            <View style={styles.emptyVehicleIconWrap}>
              <Ionicons color={colors.primary} name="add" size={24} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.emptyVehicleTitle}>Ajouter un véhicule</Text>
              <Text style={styles.emptyVehicleSubtitle}>Vous devez d'abord créer un véhicule</Text>
            </View>
            <Ionicons color="#5874A3" name="chevron-forward" size={20} />
          </Pressable>
        ) : (
          <Pressable
            onPress={cycleVehicle}
            style={({ pressed }) => [styles.vehicleContent, pressed && styles.pressed]}
          >
            <Image
              resizeMode="cover"
              source={activeVehicle?.imageUri ? { uri: activeVehicle.imageUri } : vehicleImage}
              style={styles.vehicleImage}
            />
            <View style={styles.vehicleInfo}>
              <Text style={styles.vehicleName}>{activeVehicle?.brand} {activeVehicle?.model}</Text>
              <View style={styles.plateRow}>
                <View style={styles.plateBadge}>
                  <Text style={styles.plateBadgeText}>MA</Text>
                </View>
                <Text style={styles.plateText}>{activeVehicle?.registration}</Text>
              </View>
            </View>
            {vehicles.length > 1 ? (
              <View style={{ alignItems: 'center' }}>
                <Ionicons color="#5874A3" name="swap-horizontal" size={20} />
                <Text style={{ fontSize: 10, color: '#5874A3', marginTop: 2 }}>Changer</Text>
              </View>
            ) : null}
          </Pressable>
        )}

        {/* ── Informations du document ── */}
        <View style={styles.sectionRow}>
          <View style={styles.sectionIcon}>
            <Ionicons color={colors.primary} name="document-text-outline" size={18} />
          </View>
          <Text style={styles.sectionTitle}>Informations du document</Text>
        </View>

        {/* Type de document */}
        <Text style={styles.fieldLabel}>Type de document *</Text>
        <Pressable
          style={({ pressed }) => [
            styles.selectBox,
            submitted && !title.trim() && styles.inputError,
            pressed && styles.pressed,
          ]}
          onPress={() => setShowTypeModal(true)}
        >
          <Ionicons color="#5874A3" name="document-outline" size={20} />
          <Text
            style={[
              styles.selectText,
              !title && styles.placeholderText,
            ]}
          >
            {title || 'Choisir le type de document'}
          </Text>
          <Ionicons color="#5874A3" name="chevron-down" size={20} />
        </Pressable>
        {submitted && !title.trim() ? (
          <Text style={styles.errorText}>Le type de document est obligatoire.</Text>
        ) : null}

        {/* Numéro + Date side by side */}
        <View style={styles.rowFields}>
          <View style={styles.halfField}>
            <Text style={styles.fieldLabel}>Numéro du document</Text>
            <View
              style={[
                styles.inputBox,
                submitted && !number.trim() && styles.inputError,
              ]}
            >
              <Text style={styles.hashIcon}>#</Text>
              <TextInput
                autoCapitalize="characters"
                onChangeText={setNumber}
                placeholder="Ex: POL12345678"
                placeholderTextColor="#8396B7"
                style={styles.inputField}
                value={number}
              />
            </View>
          </View>
          <View style={styles.halfField}>
            <Text style={styles.fieldLabel}>Date d'expiration *</Text>
            {Platform.OS === 'web' ? (
              <View
                style={[
                  styles.inputBox,
                  submitted && !validDate && styles.inputError,
                ]}
              >
                <Ionicons color="#5874A3" name="calendar-outline" size={20} />
                {createElement('input', {
                  'aria-label': "Date d'expiration",
                  onChange: (event: { target: { value: string } }) => {
                    const value = event.target.value;
                    setExpiryDate(value);
                    if (value) setDateObj(new Date(`${value}T12:00:00`));
                  },
                  style: {
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#0D2B45',
                    flex: 1,
                    fontFamily: 'inherit',
                    fontSize: 15,
                    minWidth: 0,
                    outline: 'none',
                    padding: '12px 0',
                  },
                  type: 'date',
                  value: expiryDate,
                })}
              </View>
            ) : (
              <Pressable
                style={[
                  styles.inputBox,
                  submitted && !validDate && styles.inputError,
                ]}
                onPress={() => setShowDatePicker(true)}
              >
                <Ionicons color="#5874A3" name="calendar-outline" size={20} />
                <Text style={[styles.inputField, !expiryDate && styles.placeholderText]}>
                  {expiryDate || 'Sélectionner'}
                </Text>
              </Pressable>
            )}
            {showDatePicker && Platform.OS === 'ios' && (
              <Modal transparent animationType="slide" visible={showDatePicker}>
                <Pressable style={styles.datePickerModalBackdrop} onPress={() => setShowDatePicker(false)}>
                  <Pressable style={styles.datePickerModalContent} onPress={() => {}}>
                    <View style={styles.datePickerToolbar}>
                      <Pressable onPress={() => setShowDatePicker(false)}>
                        <Text style={styles.datePickerDoneText}>Valider</Text>
                      </Pressable>
                    </View>
                    <DateTimePicker
                      value={dateObj}
                      mode="date"
                      display="spinner"
                      onChange={handleDateChange}
                    />
                  </Pressable>
                </Pressable>
              </Modal>
            )}
            {showDatePicker && Platform.OS === 'android' && (
              <DateTimePicker
                value={dateObj}
                mode="date"
                display="default"
                onChange={handleDateChange}
              />
            )}
          </View>
        </View>
        {submitted && !number.trim() ? (
          <Text style={styles.errorText}>Le numéro est obligatoire.</Text>
        ) : null}
        {submitted && !validDate ? (
          <Text style={styles.errorText}>
            Utilisez une date valide au format AAAA-MM-JJ.
          </Text>
        ) : null}

        {/* Émetteur */}
        <Text style={styles.fieldLabel}>Émetteur</Text>
        <View
          style={[
            styles.inputBox,
            submitted && !issuer.trim() && styles.inputError,
          ]}
        >
          <Ionicons color="#5874A3" name="business-outline" size={20} />
          <TextInput
            onChangeText={setIssuer}
            placeholder="Ex: AXA Assurance Maroc"
            placeholderTextColor="#8396B7"
            style={styles.inputField}
            value={issuer}
          />
        </View>
        {submitted && !issuer.trim() ? (
          <Text style={styles.errorText}>L'organisme est obligatoire.</Text>
        ) : null}

        {/* Statut */}
        <Text style={styles.fieldLabel}>Statut</Text>
        <View style={styles.statusRow}>
          {statusOptions.map((opt) => {
            const active = status === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => setStatus(opt.key)}
                style={[
                  styles.statusCard,
                  { backgroundColor: active ? opt.soft : '#F6F8FB' },
                  active && { borderColor: opt.color, borderWidth: 2 },
                ]}
              >
                <View
                  style={[
                    styles.statusIconWrap,
                    {
                      backgroundColor: active
                        ? `${opt.color}12`
                        : '#E8EEF8',
                    },
                  ]}
                >
                  <Ionicons
                    color={active ? opt.color : '#8396B7'}
                    name={opt.icon}
                    size={24}
                  />
                </View>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.statusLabel,
                    { color: active ? opt.color : '#8396B7' },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>


        {/* ── Notes ── */}
        <View style={styles.sectionRow}>
          <View style={styles.sectionIcon}>
            <Ionicons color={colors.primary} name="document-text-outline" size={18} />
          </View>
          <Text style={styles.sectionTitle}>Notes (optionnel)</Text>
        </View>
        <View style={styles.notesBox}>
          <TextInput
            maxLength={NOTES_MAX}
            multiline
            onChangeText={setNotes}
            placeholder="Ajoutez des notes sur ce document..."
            placeholderTextColor="#8396B7"
            style={styles.notesInput}
            textAlignVertical="top"
            value={notes}
          />
          <Text style={styles.notesCounter}>
            {notes.length}/{NOTES_MAX}
          </Text>
        </View>
      </ScrollView>

      {/* ── Bottom Button ── */}
      <View style={styles.bottomBar}>
        <Pressable
          accessibilityRole="button"
          onPress={save}
          style={({ pressed }) => [
            styles.nextButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.nextButtonText}>Suivant</Text>
          <Ionicons color={colors.white} name="arrow-forward" size={22} />
        </Pressable>
      </View>

      {/* ── Modals ── */}
      <Modal
        animationType="fade"
        onRequestClose={() => setShowTypeModal(false)}
        transparent
        visible={showTypeModal}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowTypeModal(false)}>
          <Pressable style={styles.modalCard} onPress={() => undefined}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Type de document</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {DOCUMENT_TYPES.map((typeOption) => {
                const selected = title === typeOption;
                return (
                  <Pressable
                    key={typeOption}
                    onPress={() => {
                      setTitle(typeOption);
                      setShowTypeModal(false);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      selected && styles.optionSelected,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                      {typeOption}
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

/* ── Sub-Components ── */

function HeaderButton({
  accessibilityLabel,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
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
      <Ionicons color={colors.text} name={icon} size={25} />
    </Pressable>
  );
}

/* ── Styles ── */

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
  },

  /* Header */
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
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
  notificationDot: {
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    height: 11,
    position: 'absolute',
    right: 2,
    top: 0,
    width: 11,
  },

  /* Progress */
  progressContainer: {
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
    marginBottom: 6,
  },
  progressSegment: {
    flex: 1,
    height: 5,
    borderRadius: 3,
  },
  progressActive: {
    backgroundColor: colors.primary,
  },
  progressCurrent: {
    backgroundColor: '#A3C8FF',
  },
  progressInactive: {
    backgroundColor: '#DDE6F4',
  },
  progressLabel: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },

  /* Content */
  content: {
    paddingHorizontal: spacing.md,
    paddingBottom: 100,
    gap: spacing.mdSm,
  },

  /* Vehicle Card */
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emptyVehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4F7FB',
    borderColor: '#DDE6F4',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  emptyVehicleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyVehicleTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  emptyVehicleSubtitle: {
    color: '#5874A3',
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  vehicleCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  vehicleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.mdSm,
    gap: spacing.mdSm,
    ...shadows.soft,
  },
  vehicleImage: {
    width: 90,
    height: 60,
    borderRadius: radii.sm,
  },
  vehicleInfo: {
    flex: 1,
    gap: 4,
  },
  vehicleName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  plateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  plateBadge: {
    backgroundColor: colors.primary,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  plateBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  plateText: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  plateDivider: {
    color: '#8396B7',
    fontSize: typography.sizes.body,
  },

  /* Sections */
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  sectionIcon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    borderRadius: radii.xs,
    backgroundColor: colors.primarySoft,
  },
  sectionTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },

  /* Fields */
  fieldLabel: {
    color: '#466176',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    ...shadows.soft,
  },
  selectText: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.body,
  },
  placeholderText: {
    color: '#8396B7',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    ...shadows.soft,
  },
  inputError: {
    borderColor: colors.danger,
  },
  inputField: {
    flex: 1,
    color: colors.text,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.sm,
  },
  hashIcon: {
    color: '#5874A3',
    fontSize: 18,
    fontWeight: typography.weights.bold,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  halfField: {
    flex: 1,
    gap: spacing.sm,
  },
  errorText: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: -4,
  },

  /* Status */
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusCard: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radii.md,
    paddingVertical: spacing.mdSm,
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
    minHeight: 80,
    justifyContent: 'center',
  },
  statusIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: radii.round,
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },

  /* Upload */
  uploadBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    gap: 6,
  },
  uploadMainText: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  uploadOrText: {
    color: '#8396B7',
    fontSize: typography.sizes.small,
  },
  uploadChooseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: radii.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  uploadChooseText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  uploadHint: {
    color: '#8396B7',
    fontSize: typography.sizes.caption,
    marginTop: 4,
  },

  /* Selected File */
  selectedFileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.soft,
  },
  pdfIconBox: {
    width: 40,
    height: 40,
    backgroundColor: colors.danger,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfoText: {
    flex: 1,
    gap: 2,
  },
  fileName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  fileMeta: {
    color: '#8396B7',
    fontSize: typography.sizes.small,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: '#F4F7FB',
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Notes */
  notesBox: {
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    minHeight: 100,
    padding: spacing.md,
    ...shadows.soft,
  },
  notesInput: {
    color: colors.text,
    fontSize: typography.sizes.body,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  notesCounter: {
    color: '#8396B7',
    fontSize: typography.sizes.caption,
    textAlign: 'right',
    marginTop: 4,
  },

  /* Bottom Bar */
  bottomBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
    backgroundColor: colors.white,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    minHeight: 56,
    gap: spacing.sm,
    ...shadows.card,
  },
  nextButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.bold,
  },

  /* Modal */
  modalBackdrop: {
    backgroundColor: 'rgba(11, 43, 90, 0.4)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '80%',
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  modalHandle: {
    alignSelf: 'center',
    backgroundColor: '#DDE6F4',
    borderRadius: radii.round,
    height: 5,
    marginBottom: spacing.lg,
    width: 40,
  },
  modalTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  option: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
  },
  optionText: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
  },
  optionTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },

  /* Date Picker Modal */
  datePickerModalBackdrop: {
    backgroundColor: 'rgba(11, 43, 90, 0.4)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  datePickerModalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingBottom: spacing.xxl,
  },
  datePickerToolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EEF8',
  },
  datePickerDoneText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
});

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}
