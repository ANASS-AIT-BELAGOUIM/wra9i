import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type LicensePlateInputProps = {
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  error?: string;
  required?: boolean;
  value: string; // Format expected: "12345 | A | 33"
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
  // Parse existing value
  const parts = value.split(' | ');
  const part1 = parts[0] || '';
  const part2 = parts[1] || '';
  const part3 = parts[2] || '';

  const input1Ref = useRef<TextInput>(null);
  const input2Ref = useRef<TextInput>(null);
  const input3Ref = useRef<TextInput>(null);

  const updateValue = (p1: string, p2: string, p3: string) => {
    // If all are empty, return empty string
    if (!p1 && !p2 && !p3) {
      onChange('');
    } else {
      onChange(`${p1} | ${p2} | ${p3}`);
    }
  };

  const handlePart1Change = (text: string) => {
    // Only digits, max 5
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 5);
    updateValue(cleaned, part2, part3);
    if (cleaned.length === 5) {
      input2Ref.current?.focus();
    }
  };

  const handlePart2Change = (text: string) => {
    // Only Arabic or Latin letters, max 1
    const cleaned = text.replace(/[^a-zA-Z\u0600-\u06FF]/g, '').slice(0, 1);
    updateValue(part1, cleaned, part3);
    if (cleaned.length === 1) {
      input3Ref.current?.focus();
    }
  };

  const handlePart3Change = (text: string) => {
    // Only digits, max 2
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

      <View style={[styles.inputContainer, error ? styles.inputError : null]}>
        <View style={styles.maBlock}>
          <Ionicons name="star" color="#C1272D" size={8} style={{ marginBottom: 2 }} />
          <Text style={styles.maText}>MA</Text>
        </View>

        <View style={styles.fieldsContainer}>
          <TextInput
            ref={input1Ref}
            style={styles.inputPart1}
            value={part1}
            onChangeText={handlePart1Change}
            keyboardType="number-pad"
            maxLength={5}
            placeholder="12345"
            placeholderTextColor={colors.textSecondary}
          />
          <Text style={styles.separator}>|</Text>
          <TextInput
            ref={input2Ref}
            style={styles.inputPart2}
            value={part2}
            onChangeText={handlePart2Change}
            onKeyPress={handlePart2KeyPress}
            maxLength={1}
            placeholder="A"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="characters"
          />
          <Text style={styles.separator}>|</Text>
          <TextInput
            ref={input3Ref}
            style={styles.inputPart3}
            value={part3}
            onChangeText={handlePart3Change}
            onKeyPress={handlePart3KeyPress}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="33"
            placeholderTextColor={colors.textSecondary}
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
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderColor: colors.transparent,
    borderRadius: radii.input,
    borderWidth: 1.5,
    flexDirection: 'row',
    minHeight: componentSizes.input,
    paddingHorizontal: spacing.md,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  maBlock: {
    backgroundColor: '#0F52BA',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 2,
    width: 28,
    marginRight: spacing.sm,
  },
  maText: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
  },
  fieldsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputPart1: {
    minWidth: 60,
    color: colors.text,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
    textAlign: 'center',
  },
  inputPart2: {
    minWidth: 35,
    color: colors.text,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
    textAlign: 'center',
  },
  inputPart3: {
    minWidth: 40,
    color: colors.text,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
    textAlign: 'center',
  },
  separator: {
    color: colors.border,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.regular,
    marginHorizontal: spacing.xs,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
});
