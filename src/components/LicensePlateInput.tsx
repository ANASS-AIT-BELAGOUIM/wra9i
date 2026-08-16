import { useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import {
  formatLicensePlate,
  getArabicPlateLetter,
  getLatinPlateLetter,
  parseLicensePlate,
} from '@/utils/licensePlate';
import { LicensePlate } from './LicensePlate';

type LicensePlateInputProps = {
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  error?: string;
  required?: boolean;
  value: string; // Format expected: "12345 | ب | 6" or "12345 | B | 6"
  onChange: (value: string) => void;
};

export function LicensePlateInput({
  containerStyle,
  label = 'Immatriculation *',
  error,
  required,
  value,
  onChange,
}: LicensePlateInputProps) {
  const [focusedSection, setFocusedSection] = useState<
    'number' | 'letter' | 'province' | null
  >(null);

  // Parse existing plate value into components
  const { number: part1, letter: part2, arabicLetter, province: part3 } =
    parseLicensePlate(value);

  const input1Ref = useRef<TextInput>(null);
  const input2Ref = useRef<TextInput>(null);
  const input3Ref = useRef<TextInput>(null);

  const updateValue = (numStr: string, letStr: string, provStr: string) => {
    if (!numStr && !letStr && !provStr) {
      onChange('');
    } else {
      const formatted = formatLicensePlate(numStr, letStr, provStr);
      onChange(formatted);
    }
  };

  const handlePart1Change = (text: string) => {
    // Digits only, max 5 length
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 5);
    updateValue(cleaned, part2, part3);
    if (cleaned.length === 5) {
      input2Ref.current?.focus();
    }
  };

  const handlePart2Change = (text: string) => {
    if (!text) {
      updateValue(part1, '', part3);
      return;
    }
    // Take the last entered character to allow replacing/editing
    const char = text.slice(-1);
    // Reject numbers & special characters
    if (!/^[a-zA-Z\u0600-\u06FF]$/.test(char)) {
      return;
    }
    const latin = getLatinPlateLetter(char).slice(0, 1).toUpperCase();
    if (!latin) return;
    updateValue(part1, latin, part3);
    if (latin.length === 1) {
      input3Ref.current?.focus();
    }
  };

  const handlePart3Change = (text: string) => {
    // Digits only, max 3 length
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 3);
    updateValue(part1, part2, cleaned);
  };

  const handlePart2KeyPress = ({ nativeEvent }: any) => {
    if (nativeEvent.key === 'Backspace' && !part2) {
      input1Ref.current?.focus();
    }
  };

  const handlePart3KeyPress = ({ nativeEvent }: any) => {
    if (nativeEvent.key === 'Backspace' && !part3) {
      input2Ref.current?.focus();
    }
  };

  const currentFormattedPlate = formatLicensePlate(
    part1,
    part2 || arabicLetter,
    part3,
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      {/* 3-Part Input Box */}
      <View style={[styles.inputsRow, error ? styles.inputsRowError : null]}>
        {/* Part 1: Serial Number (1-5 digits) */}
        <View
          style={[
            styles.inputCell,
            styles.numberCell,
            focusedSection === 'number' && styles.inputCellFocused,
          ]}
        >
          <Text style={styles.cellSubLabel}>N° (1-5 ch.)</Text>
          <TextInput
            ref={input1Ref}
            style={styles.cellInput}
            value={part1}
            onChangeText={handlePart1Change}
            onFocus={() => setFocusedSection('number')}
            onBlur={() => setFocusedSection(null)}
            keyboardType="number-pad"
            maxLength={5}
            placeholder="12345"
            placeholderTextColor="#9CA3AF"
            autoCorrect={false}
          />
        </View>

        <View style={styles.cellSeparator} />

        {/* Part 2: Letter (1 Latin letter) */}
        <View
          style={[
            styles.inputCell,
            styles.letterCell,
            focusedSection === 'letter' && styles.inputCellFocused,
          ]}
        >
          <Text style={styles.cellSubLabel}>Lettre</Text>
          <TextInput
            ref={input2Ref}
            style={styles.cellInput}
            value={part2}
            onChangeText={handlePart2Change}
            onFocus={() => setFocusedSection('letter')}
            onBlur={() => setFocusedSection(null)}
            onKeyPress={handlePart2KeyPress}
            maxLength={1}
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="B"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.cellSeparator} />

        {/* Part 3: Province Code */}
        <View
          style={[
            styles.inputCell,
            styles.provinceCell,
            focusedSection === 'province' && styles.inputCellFocused,
          ]}
        >
          <Text style={styles.cellSubLabel}>Code</Text>
          <TextInput
            ref={input3Ref}
            style={styles.cellInput}
            value={part3}
            onChangeText={handlePart3Change}
            onFocus={() => setFocusedSection('province')}
            onBlur={() => setFocusedSection(null)}
            onKeyPress={handlePart3KeyPress}
            keyboardType="number-pad"
            maxLength={3}
            placeholder="6"
            placeholderTextColor="#9CA3AF"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Visual License Plate Preview */}
      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Aperçu de la plaque :</Text>
        <LicensePlate plate={currentFormattedPlate} size="large" />
      </View>

      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  inputsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#D1D5DB',
    borderRadius: radii.md,
    borderWidth: 1.5,
    padding: 6,
    gap: 4,
  },
  inputsRowError: {
    borderColor: colors.danger,
    backgroundColor: '#FEF2F2',
  },
  inputCell: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radii.sm,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  numberCell: {
    flex: 3,
  },
  letterCell: {
    flex: 2,
  },
  provinceCell: {
    flex: 2,
  },
  inputCellFocused: {
    backgroundColor: '#EFF6FF',
    borderColor: colors.primary,
    borderWidth: 1,
  },
  cellSubLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  cellInput: {
    width: '100%',
    height: 36,
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 0,
    outlineStyle: 'none',
  } as any,
  cellSeparator: {
    width: 1,
    height: 32,
    backgroundColor: '#E5E7EB',
  },
  previewContainer: {
    marginTop: spacing.xs,
    padding: spacing.sm,
    backgroundColor: '#F8FAFC',
    borderRadius: radii.md,
    alignItems: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  previewTitle: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
    color: colors.textSecondary,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
});
