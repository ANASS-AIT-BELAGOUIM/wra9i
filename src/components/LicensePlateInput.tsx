import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import {
  getLatinPlateLetter,
  parseLicensePlate,
} from '@/utils/licensePlate';

type LicensePlateInputProps = {
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  error?: string;
  required?: boolean;
  value: string; // Format expected: "12345 | B | 33"
  onChange: (value: string) => void;
};

export function LicensePlateInput({
  containerStyle,
  label,
  error,
  required,
  value,
  onChange,
}: LicensePlateInputProps) {
  const [focusedSection, setFocusedSection] = useState<
    'number' | 'letter' | 'province' | null
  >(null);

  // Parse existing plate value into parts
  const { number: part1, letter: part2, arabicLetter, province: part3 } =
    parseLicensePlate(value);

  const input1Ref = useRef<TextInput>(null);
  const input2Ref = useRef<TextInput>(null);
  const input3Ref = useRef<TextInput>(null);

  const updateValue = (p1: string, p2: string, p3: string) => {
    if (!p1 && !p2 && !p3) {
      onChange('');
    } else {
      onChange(`${p1} | ${p2} | ${p3}`);
    }
  };

  const handlePart1Change = (text: string) => {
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
    // Take the last entered character to support typing over existing char
    const char = text.slice(-1);
    // Disallow numbers completely in the letter section
    if (/[0-9]/.test(char)) {
      return;
    }
    const latin = getLatinPlateLetter(char).slice(0, 1);
    if (!latin) return;
    updateValue(part1, latin, part3);
    if (latin.length === 1) {
      input3Ref.current?.focus();
    }
  };

  const handlePart3Change = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 2);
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

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <View style={[styles.plateContainer, error ? styles.plateError : null]}>
        {/* Left Section: MA */}
        <View style={styles.maSection}>
          <Text style={styles.maText}>MA</Text>
        </View>

        <View style={styles.verticalDivider} />

        {/* Number Section (5 digits) */}
        <View
          style={[
            styles.numberSection,
            focusedSection === 'number' && styles.focusedSectionBox,
          ]}
        >
          <TextInput
            ref={input1Ref}
            style={styles.numberInput}
            value={part1}
            onChangeText={handlePart1Change}
            onFocus={() => setFocusedSection('number')}
            onBlur={() => setFocusedSection(null)}
            caretHidden={true}
            selectionColor="transparent"
            keyboardType="number-pad"
            maxLength={5}
            placeholder="00000"
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.verticalDivider} />

        {/* Letter Section (Single input capturing both French & Arabic letters) */}
        <Pressable
          style={[
            styles.letterSection,
            focusedSection === 'letter' && styles.focusedSectionBox,
          ]}
          onPress={() => input2Ref.current?.focus()}
        >
          <Text style={[styles.arabicText, !arabicLetter && styles.placeholderText]}>
            {arabicLetter || 'أ'}
          </Text>
          <View style={styles.horizontalDivider} />
          <Text style={[styles.latinText, !part2 && styles.placeholderText]}>
            {part2 || 'A'}
          </Text>
          <TextInput
            ref={input2Ref}
            style={styles.hiddenInput}
            value={part2}
            onChangeText={handlePart2Change}
            onFocus={() => setFocusedSection('letter')}
            onBlur={() => setFocusedSection(null)}
            onKeyPress={handlePart2KeyPress}
            caretHidden={true}
            selectionColor="transparent"
            maxLength={2}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </Pressable>

        <View style={styles.verticalDivider} />

        {/* Province / Series Section (2 digits) */}
        <View
          style={[
            styles.provinceSection,
            focusedSection === 'province' && styles.focusedSectionBox,
          ]}
        >
          <TextInput
            ref={input3Ref}
            style={styles.provinceInput}
            value={part3}
            onChangeText={handlePart3Change}
            onFocus={() => setFocusedSection('province')}
            onBlur={() => setFocusedSection(null)}
            onKeyPress={handlePart3KeyPress}
            caretHidden={true}
            selectionColor="transparent"
            keyboardType="number-pad"
            maxLength={2}
            placeholder="00"
            placeholderTextColor="#9CA3AF"
          />
        </View>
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
  plateContainer: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: '#111827',
    borderRadius: radii.sm,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 52,
    overflow: 'hidden',
    width: '100%',
  },
  plateError: {
    borderColor: colors.danger,
  },
  focusedSectionBox: {
    backgroundColor: '#E9F8F0',
  },
  maSection: {
    width: 48,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
    paddingVertical: 4,
  },
  maText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: '700',
  },
  verticalDivider: {
    width: 1.5,
    height: '100%',
    backgroundColor: '#111827',
    flexShrink: 0,
  },
  numberSection: {
    flex: 3.5,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  numberInput: {
    width: '100%',
    height: '100%',
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 0,
    outlineStyle: 'none',
  } as any,
  letterSection: {
    flex: 2,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 2,
    position: 'relative',
  },
  arabicText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 16,
  },
  horizontalDivider: {
    width: '75%',
    height: 1.5,
    backgroundColor: '#111827',
    marginVertical: 1,
  },
  latinText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 14,
  },
  hiddenInput: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0,
    outlineStyle: 'none',
  } as any,
  provinceSection: {
    flex: 2,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  provinceInput: {
    width: '100%',
    height: '100%',
    color: '#111827',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 0,
    outlineStyle: 'none',
  } as any,
  placeholderText: {
    color: '#9CA3AF',
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
});
