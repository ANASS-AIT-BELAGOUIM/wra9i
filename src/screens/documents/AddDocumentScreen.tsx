import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppInput } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDocument'>;

export function AddDocumentScreen({ navigation }: Props) {
  const { addDocument } = useDocuments();
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [number, setNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validDate =
    /^\d{4}-\d{2}-\d{2}$/.test(expiryDate) &&
    !Number.isNaN(new Date(`${expiryDate}T00:00:00`).getTime());

  const save = () => {
    setSubmitted(true);
    if (!title.trim() || !issuer.trim() || !number.trim() || !validDate) return;

    const documentId = addDocument({
      expiryDate,
      issuer: issuer.trim(),
      number: number.trim().toUpperCase(),
      title: title.trim(),
    });
    navigation.replace('ViewDocument', { documentId });
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <View style={styles.heroIcon}>
          <Ionicons color={colors.primary} name="document-text-outline" size={34} />
        </View>
        <View style={styles.heroCopy}>
          <Text style={styles.heroTitle}>Nouveau document</Text>
          <Text style={styles.heroText}>
            Renseignez les informations principales du document.
          </Text>
        </View>
      </View>

      <AppInput
        error={submitted && !title.trim() ? 'Le type de document est obligatoire.' : undefined}
        inputContainerStyle={styles.input}
        label="Type de document *"
        leftAccessory={
          <Ionicons color="#5874A3" name="document-outline" size={22} />
        }
        onChangeText={setTitle}
        placeholder="Ex. Assurance"
        value={title}
      />
      <AppInput
        error={submitted && !issuer.trim() ? "L'organisme est obligatoire." : undefined}
        inputContainerStyle={styles.input}
        label="Organisme émetteur *"
        leftAccessory={
          <Ionicons color="#5874A3" name="business-outline" size={22} />
        }
        onChangeText={setIssuer}
        placeholder="Ex. AXA Assurance Maroc"
        value={issuer}
      />
      <AppInput
        autoCapitalize="characters"
        error={submitted && !number.trim() ? 'Le numéro est obligatoire.' : undefined}
        inputContainerStyle={styles.input}
        label="Numéro du document *"
        leftAccessory={
          <Ionicons color="#5874A3" name="barcode-outline" size={22} />
        }
        onChangeText={setNumber}
        placeholder="Ex. POL12345678"
        value={number}
      />
      <AppInput
        error={
          submitted && !validDate
            ? 'Utilisez une date valide au format AAAA-MM-JJ.'
            : undefined
        }
        inputContainerStyle={styles.input}
        keyboardType="numbers-and-punctuation"
        label="Date d’expiration *"
        leftAccessory={
          <Ionicons color="#5874A3" name="calendar-outline" size={22} />
        }
        maxLength={10}
        onChangeText={setExpiryDate}
        placeholder="2027-12-31"
        value={expiryDate}
      />

      <View style={styles.infoCard}>
        <Ionicons color={colors.primary} name="information-circle-outline" size={23} />
        <Text style={styles.infoText}>
          Le statut À jour, Bientôt expiré ou Expiré sera calculé automatiquement.
        </Text>
      </View>

      <AppButton
        leftIcon={
          <Ionicons color={colors.white} name="checkmark-circle-outline" size={22} />
        }
        onPress={save}
        size="large"
        style={styles.saveButton}
        title="Enregistrer le document"
      />
      <AppButton
        onPress={() => navigation.goBack()}
        size="large"
        title="Annuler"
        variant="outline"
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 680,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 62,
    justifyContent: 'center',
    width: 62,
    ...shadows.soft,
  },
  heroCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  heroText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  input: {
    borderColor: '#DDE6F4',
    minHeight: 58,
    ...shadows.soft,
  },
  infoCard: {
    alignItems: 'center',
    backgroundColor: '#F2F6FF',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.mdSm,
    padding: spacing.md,
  },
  infoText: {
    color: '#5874A3',
    flex: 1,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  saveButton: {
    borderRadius: radii.sm,
    marginTop: spacing.sm,
    ...shadows.card,
  },
});
