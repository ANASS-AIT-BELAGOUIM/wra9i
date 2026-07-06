import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';

type FileDetails = {
  name: string;
  uri: string;
  size: string;
  type: string;
  pages: string;
};
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppInput } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { getBase64URI } from '@/utils/fileToBase64';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import { formatLocalDate, parseLocalDate } from '@/utils/date';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditDocument'>;

export function EditDocumentScreen({ navigation, route }: Props) {
  const { documents, updateDocument } = useDocuments();
  const document = documents.find((item) => item.id === route.params.documentId);

  const [title, setTitle] = useState(document?.title ?? '');
  const [number, setNumber] = useState(document?.number ?? '');
  const [issuer, setIssuer] = useState(document?.issuer ?? '');
  const [expiryDate, setExpiryDate] = useState(document?.expiryDate ?? '');
  const [dateValue, setDateValue] = useState(
    parseLocalDate(document?.expiryDate) ?? new Date(),
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newFile, setNewFile] = useState<FileDetails | null>(null);
  const [fileDeleted, setFileDeleted] = useState(false);

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf'],
        copyToCacheDirectory: true,
      });

      if (result.canceled === false) {
        const pickedFile = result.assets[0];
        const sizeMb = pickedFile.size ? (pickedFile.size / (1024 * 1024)).toFixed(1) : '1.2';
        
        let finalUri = pickedFile.uri;
        try {
          finalUri = await getBase64URI(pickedFile.uri, 'application/pdf');
        } catch (e) {
          console.log('Failed to convert PDF to base64, falling back to local URI', e);
        }

        setNewFile({
          name: pickedFile.name || 'Assurance_2025.pdf',
          uri: finalUri,
          size: `${sizeMb} Mo`,
          type: 'PDF',
          pages: '2 pages',
        });
        setFileDeleted(false);
      }
    } catch (err) {
      console.log('Error picking document', err);
    }
  };

  const handleDeleteDocument = () => {
    setNewFile(null);
    setFileDeleted(true);
  };

  if (!document) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Ionicons color="#91A2BE" name="document-outline" size={52} />
          <Text style={styles.notFoundTitle}>Document introuvable</Text>
          <AppButton title="Retour" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  const handleDateChange = (
    _event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDateValue(selectedDate);
      setExpiryDate(formatLocalDate(selectedDate));
    }
  };

  const handleSave = () => {
    setSubmitted(true);
    if (!title.trim() || !number.trim() || !issuer.trim() || !expiryDate) return;

    const updates: any = {
      expiryDate,
      issuer: issuer.trim(),
      number: number.trim().toUpperCase(),
      title: title.trim(),
    };

    if (newFile) {
      updates.fileName = newFile.name;
      updates.fileSize = newFile.size;
      updates.fileType = newFile.type;
      updates.fileUri = newFile.uri;
      updates.pages = newFile.pages;
    } else if (fileDeleted) {
      updates.fileName = undefined;
      updates.fileSize = undefined;
      updates.fileType = undefined;
      updates.fileUri = undefined;
      updates.pages = undefined;
    }

    updateDocument(document.id, updates);
    navigation.goBack();
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color="#0B2B5A" name="arrow-back" size={25} />
        </Pressable>
        <Text style={styles.headerTitle}>Modifier le document</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {fileDeleted && !newFile ? (
            <View style={[styles.formCard, { alignItems: 'center', paddingVertical: 32 }]}>
              <Ionicons color={colors.primary} name="cloud-upload-outline" size={48} />
              <Text style={{ color: '#0B2B5A', fontSize: 16, fontWeight: 'bold', marginTop: 12 }}>Glissez votre document ici</Text>
              <Text style={{ color: '#8396B7', fontSize: 14, marginVertical: 8 }}>ou</Text>
              <Pressable
                onPress={handlePickDocument}
                style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.primarySoft, borderRadius: 8, paddingHorizontal: 24, paddingVertical: 12 }, pressed && styles.pressed]}
              >
                <Ionicons color={colors.primary} name="document-attach-outline" size={20} />
                <Text style={{ color: colors.primary, fontSize: 14, fontWeight: 'bold' }}>Sélectionner un PDF</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.fileCard}>
              <View style={styles.pdfIcon}>
                <Ionicons color={colors.white} name="document-text" size={30} />
                <Text style={styles.pdfLabel}>PDF</Text>
              </View>
              <View style={styles.fileCopy}>
                <Text numberOfLines={1} style={styles.fileName}>
                  {newFile?.name ?? document.fileName ?? `${document.title}.pdf`}
                </Text>
                <Text style={styles.fileMeta}>
                  {newFile?.type ?? document.fileType ?? 'PDF'} • {newFile?.size ?? document.fileSize ?? '—'} •{' '}
                  {newFile?.pages ?? document.pages ?? '—'}
                </Text>
              </View>
              <Pressable
                onPress={handlePickDocument}
                style={({ pressed }) => [
                  { padding: 8, backgroundColor: '#F4F7FB', borderRadius: 8 },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="refresh-outline" size={20} color={colors.primary} />
              </Pressable>
              <Pressable
                onPress={handleDeleteDocument}
                style={({ pressed }) => [
                  { padding: 8, backgroundColor: '#FEE2E2', borderRadius: 8, marginLeft: 8 },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="trash-outline" size={20} color={colors.danger} />
              </Pressable>
            </View>
          )}

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Informations du document</Text>

            <AppInput
              error={submitted && !title.trim() ? 'Le type est obligatoire.' : undefined}
              label="Type de document"
              leftAccessory={
                <Ionicons color="#7187A8" name="document-text-outline" size={21} />
              }
              onChangeText={setTitle}
              placeholder="Ex. Assurance"
              required
              value={title}
            />

            <AppInput
              autoCapitalize="characters"
              error={submitted && !number.trim() ? 'Le numéro est obligatoire.' : undefined}
              label="Numéro du document"
              leftAccessory={
                <Ionicons color="#7187A8" name="keypad-outline" size={21} />
              }
              onChangeText={setNumber}
              placeholder="Ex. POL12345678"
              required
              value={number}
            />

            <AppInput
              error={submitted && !issuer.trim() ? 'L’émetteur est obligatoire.' : undefined}
              label="Émetteur"
              leftAccessory={
                <Ionicons color="#7187A8" name="business-outline" size={21} />
              }
              onChangeText={setIssuer}
              placeholder="Ex. AXA Assurance Maroc"
              required
              value={issuer}
            />

            <View style={styles.field}>
              <Text style={styles.label}>
                Date d’expiration <Text style={styles.required}>*</Text>
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setShowDatePicker(true)}
                style={({ pressed }) => [
                  styles.dateInput,
                  submitted && !expiryDate ? styles.dateInputError : null,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons color="#7187A8" name="calendar-outline" size={21} />
                <Text
                  style={[
                    styles.dateText,
                    !expiryDate ? styles.datePlaceholder : null,
                  ]}
                >
                  {expiryDate ? formatDisplayDate(expiryDate) : 'Choisir une date'}
                </Text>
                <Ionicons color="#7187A8" name="chevron-down" size={20} />
              </Pressable>
              {submitted && !expiryDate ? (
                <Text style={styles.error}>La date est obligatoire.</Text>
              ) : null}
            </View>

            {showDatePicker && Platform.OS === 'android' ? (
              <DateTimePicker
                display="default"
                mode="date"
                onChange={handleDateChange}
                value={dateValue}
              />
            ) : null}
          </View>
        </ScrollView>

        <View style={styles.bottomActions}>
          <AppButton
            leftIcon={<Ionicons color={colors.white} name="save-outline" size={21} />}
            onPress={handleSave}
            size="large"
            title="Enregistrer les modifications"
          />
        </View>
      </KeyboardAvoidingView>

      {Platform.OS === 'ios' ? (
        <Modal
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
          transparent
          visible={showDatePicker}
        >
          <Pressable
            onPress={() => setShowDatePicker(false)}
            style={styles.modalOverlay}
          >
            <Pressable style={styles.dateSheet}>
              <View style={styles.dateSheetHeader}>
                <Text style={styles.dateSheetTitle}>Date d’expiration</Text>
                <Pressable onPress={() => setShowDatePicker(false)}>
                  <Text style={styles.doneText}>Terminé</Text>
                </Pressable>
              </View>
              <DateTimePicker
                display="spinner"
                mode="date"
                onChange={handleDateChange}
                value={dateValue}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </SafeAreaView>
  );
}

function parseLocalDate(value?: string) {
  if (!value) return null;
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#F7F9FC',
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
    ...shadows.soft,
  },
  headerPlaceholder: {
    width: 46,
  },
  headerTitle: {
    color: '#071F69',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  content: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 680,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    width: '100%',
  },
  fileCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  pdfIcon: {
    alignItems: 'center',
    backgroundColor: '#EF2436',
    borderRadius: radii.sm,
    height: 62,
    justifyContent: 'center',
    width: 56,
  },
  pdfLabel: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
    marginTop: -3,
  },
  fileCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  fileName: {
    color: '#071F69',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  fileMeta: {
    color: '#7182B2',
    fontSize: typography.sizes.small,
  },
  formCard: {
    backgroundColor: colors.white,
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.mdLg,
    padding: spacing.md,
    ...shadows.soft,
  },
  sectionTitle: {
    color: '#071F69',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  field: {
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
  dateInput: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
  },
  dateInputError: {
    borderColor: colors.danger,
  },
  dateText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
  },
  datePlaceholder: {
    color: colors.textMuted,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
  },
  bottomActions: {
    backgroundColor: colors.white,
    borderTopColor: '#E8EEF8',
    borderTopWidth: 1,
    padding: spacing.md,
  },
  modalOverlay: {
    backgroundColor: 'rgba(13, 43, 69, 0.42)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  dateSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  dateSheetHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
  },
  dateSheetTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  doneText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  notFound: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
    maxWidth: 420,
    padding: spacing.lg,
    width: '100%',
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  pressed: {
    opacity: 0.72,
  },
});
