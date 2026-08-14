import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { createElement, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './AppButton';
import { colors, radii, spacing, typography } from '@/theme';
import { formatDate, toLocalDate } from '@/utils/date';

type DateInputProps = {
  error?: string;
  label: string;
  onChange: (value: string) => void;
  required?: boolean;
  value?: string;
};

export function DateInput({
  error,
  label,
  onChange,
  required,
  value,
}: DateInputProps) {
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setVisible(false);
    }
    if (selected) {
      onChange(toLocalDate(selected));
    }
    if (event.type === 'dismissed') {
      setVisible(false);
    }
  };

  const handleWebContainerPress = () => {
    if (inputRef.current) {
      try {
        if ('showPicker' in inputRef.current && typeof (inputRef.current as any).showPicker === 'function') {
          (inputRef.current as any).showPicker();
        } else {
          inputRef.current.focus();
          inputRef.current.click();
        }
      } catch {
        inputRef.current.focus();
      }
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {Platform.OS === 'web' ? (
        <Pressable
          onPress={handleWebContainerPress}
          style={({ pressed }) => [
            styles.field,
            error ? styles.invalid : null,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.primary} name="calendar-outline" size={20} style={styles.icon} />
          {createElement('input', {
            'aria-label': label,
            ref: (node: HTMLInputElement | null) => {
              inputRef.current = node;
            },
            onChange: (event: { target: { value: string } }) =>
              onChange(event.target.value),
            onClick: (e: any) => {
              e.stopPropagation();
            },
            style: {
              background: 'transparent',
              border: 'none',
              color: colors.text,
              cursor: 'pointer',
              flex: 1,
              fontSize: typography.sizes.body,
              outline: 'none',
              padding: spacing.mdSm,
              width: '100%',
            },
            type: 'date',
            value: value ?? '',
          })}
        </Pressable>
      ) : (
        <>
          <Pressable
            onPress={() => setVisible(true)}
            style={({ pressed }) => [
              styles.field,
              error ? styles.invalid : null,
              visible && styles.focused,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.primary} name="calendar-outline" size={20} style={styles.icon} />
            <Text style={value ? styles.value : styles.placeholder}>
              {value ? formatDate(value) : 'Sélectionner une date'}
            </Text>
          </Pressable>

          {visible ? (
            <DateTimePicker
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              mode="date"
              onChange={handleChange}
              value={value ? new Date(`${value}T12:00:00`) : new Date()}
            />
          ) : null}

          {visible && Platform.OS === 'ios' ? (
            <AppButton
              onPress={() => setVisible(false)}
              title="Valider la date"
              variant="outline"
              style={styles.iosSubmitBtn}
            />
          ) : null}
        </>
      )}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  required: {
    color: colors.danger,
  },
  field: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.input,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 50,
    paddingHorizontal: spacing.md,
  },
  invalid: {
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.9,
  },
  icon: {
    marginRight: spacing.sm,
  },
  value: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
    paddingVertical: spacing.mdSm,
  },
  placeholder: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  iosSubmitBtn: {
    marginTop: spacing.sm,
  },
});
