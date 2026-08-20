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
import type { PlateFormat } from '@/types/models';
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
  format?: PlateFormat;
  value: string; // Format expected: "12345 | ب | 6" or "12345"
  onChange: (value: string) => void;
  onStructuredChange?: (data: {
    licensePlate: string;
    plateFormat: PlateFormat;
    plateNumber: string;
    plateLetter: string | null;
    plateRegion: string | null;
  }) => void;
};

export function LicensePlateInput({
  containerStyle,
  label = 'Immatriculation *',
  error,
  required,
  format = 'standard',
  value,
  onChange,
  onStructuredChange,
}: LicensePlateInputProps) {
  const isCyclo = format === 'cyclomoteur';
  const [focusedSection, setFocusedSection] = useState<
    'number' | 'letter' | 'province' | 'cyclo' | null
  >(null);

  // Parse existing plate value into components
  const { number: part1, letter: part2, arabicLetter, province: part3 } =
    parseLicensePlate(value, format);

  const input1Ref = useRef<TextInput>(null);
  const input2Ref = useRef<TextInput>(null);
  const input3Ref = useRef<TextInput>(null);
  const cycloProvinceRef = useRef<TextInput>(null);
  const cycloNumberRef = useRef<TextInput>(null);

  const updateStandardValue = (numStr: string, letStr: string, provStr: string) => {
    if (!numStr && !letStr && !provStr) {
      onChange('');
      onStructuredChange?.({
        licensePlate: '',
        plateFormat: format,
        plateNumber: '',
        plateLetter: null,
        plateRegion: null,
      });
    } else {
      const formatted = formatLicensePlate(numStr, letStr, provStr, format);
      onChange(formatted);
      onStructuredChange?.({
        licensePlate: formatted,
        plateFormat: format,
        plateNumber: numStr,
        plateLetter: letStr || null,
        plateRegion: provStr || null,
      });
    }
  };

  const updateCycloValue = (provStr: string, numStr: string) => {
    if (!provStr && !numStr) {
      onChange('');
      onStructuredChange?.({
        licensePlate: '',
        plateFormat: 'cyclomoteur',
        plateNumber: '',
        plateLetter: null,
        plateRegion: null,
      });
    } else {
      const formatted = formatLicensePlate(numStr, null, provStr, 'cyclomoteur');
      onChange(formatted);
      onStructuredChange?.({
        licensePlate: formatted,
        plateFormat: 'cyclomoteur',
        plateNumber: numStr,
        plateLetter: null,
        plateRegion: provStr || null,
      });
    }
  };

  const handleCycloNumberChange = (text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase();
    updateCycloValue(part3, cleaned);
    if (cleaned.length >= 6) {
      cycloProvinceRef.current?.focus();
    }
  };

  const handleCycloProvinceChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 2);
    updateCycloValue(cleaned, part1);
  };

  const handleCycloProvinceKeyPress = ({ nativeEvent }: any) => {
    if (nativeEvent.key === 'Backspace' && !part3) {
      cycloNumberRef.current?.focus();
    }
  };

  const handlePart1Change = (text: string) => {
    // Digits only, max 6 length
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 6);
    updateStandardValue(cleaned, part2, part3);
    if (cleaned.length === 6) {
      input2Ref.current?.focus();
    }
  };

  const handlePart2Change = (text: string) => {
    if (!text) {
      updateStandardValue(part1, '', part3);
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
    updateStandardValue(part1, latin, part3);
    if (latin.length === 1) {
      input3Ref.current?.focus();
    }
  };

  const handlePart3Change = (text: string) => {
    // Digits only, max 2 length
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 2);
    updateStandardValue(part1, part2, cleaned);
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

  const currentFormattedPlate = isCyclo
    ? formatLicensePlate(part1, null, part3, 'cyclomoteur')
    : formatLicensePlate(part1, part2 || arabicLetter, part3, format);

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      {/* Cyclomoteur Input Format: [ Numéro ] | [ Province (Code) ] */}
      {isCyclo ? (
        <View style={[styles.inputsRow, error ? styles.inputsRowError : null]}>
          {/* Registration Number (Left) (1-6 characters) */}
          <View
            style={[
              styles.inputCell,
              styles.cycloNumberCell,
              focusedSection === 'number' && styles.inputCellFocused,
            ]}
          >
            <Text style={styles.cellSubLabel}>N° (1-6 ch.)</Text>
            <TextInput
              ref={cycloNumberRef}
              style={styles.cellInput}
              value={part1}
              onChangeText={handleCycloNumberChange}
              onFocus={() => setFocusedSection('number')}
              onBlur={() => setFocusedSection(null)}
              maxLength={6}
              placeholder="123456"
              placeholderTextColor="#9CA3AF"
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          <View style={styles.cellSeparator} />

          {/* Province / Code (Right) (1-2 digits) */}
          <View
            style={[
              styles.inputCell,
              styles.provinceCell,
              focusedSection === 'province' && styles.inputCellFocused,
            ]}
          >
            <Text style={styles.cellSubLabel}>Code</Text>
            <TextInput
              ref={cycloProvinceRef}
              style={styles.cellInput}
              value={part3}
              onChangeText={handleCycloProvinceChange}
              onFocus={() => setFocusedSection('province')}
              onBlur={() => setFocusedSection(null)}
              onKeyPress={handleCycloProvinceKeyPress}
              keyboardType="number-pad"
              maxLength={2}
              placeholder="36"
              placeholderTextColor="#9CA3AF"
              autoCorrect={false}
            />
          </View>
        </View>
      ) : (
        /* Standard 3-Part Input Format: [ Numéro ] | [ Lettre ] | [ Code ] */
        <View style={[styles.inputsRow, error ? styles.inputsRowError : null]}>
          {/* Part 1: Serial Number (1-6 digits) */}
          <View
            style={[
              styles.inputCell,
              styles.numberCell,
              focusedSection === 'number' && styles.inputCellFocused,
            ]}
          >
            <Text style={styles.cellSubLabel}>N° (1-6 ch.)</Text>
            <TextInput
              ref={input1Ref}
              style={styles.cellInput}
              value={part1}
              onChangeText={handlePart1Change}
              onFocus={() => setFocusedSection('number')}
              onBlur={() => setFocusedSection(null)}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="123456"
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
              placeholder="A"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.cellSeparator} />

          {/* Part 3: Province Code (1-2 digits) */}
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
              maxLength={2}
              placeholder="36"
              placeholderTextColor="#9CA3AF"
              autoCorrect={false}
            />
          </View>
        </View>
      )}

      {/* Visual License Plate Preview */}
      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Aperçu de la plaque :</Text>
        <LicensePlate
          format={format}
          plate={currentFormattedPlate}
          size="large"
        />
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
  cycloNumberCell: {
    flex: 4,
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
