import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { createElement, useState } from 'react';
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
  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') setVisible(false);
    if (event.type === 'set' && selected) onChange(toLocalDate(selected));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.required}> *</Text> : null}
      </Text>
      {Platform.OS === 'web' ? (
        <View style={[styles.field, error && styles.invalid]}>
          <Ionicons color={colors.textSecondary} name="calendar-outline" size={20} style={styles.icon} />
          {createElement('input', {
            'aria-label': label,
            onChange: (event: { target: { value: string } }) =>
              onChange(event.target.value),
            style: {
              background: 'transparent',
              border: 'none',
              color: colors.text,
              flex: 1,
              fontSize: typography.sizes.body,
              outline: 'none',
              padding: spacing.mdSm,
            },
            type: 'date',
            value: value ?? '',
          })}
        </View>
      ) : (
        <>
          <Pressable
            onPress={() => setVisible(true)}
            style={({ pressed }) => [
              styles.field,
              error && styles.invalid,
              visible && styles.focused,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.textSecondary} name="calendar-outline" size={20} style={styles.icon} />
            <Text style={value ? styles.value : styles.placeholder}>
              {value ? formatDate(value) : 'Sélectionner une date'}
            </Text>
          </Pressable>
          {visible ? (
            <DateTimePicker
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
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
  field: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderColor: colors.transparent,
    borderRadius: radii.input,
    borderWidth: 1.5,
    flexDirection: 'row',
    minHeight: 52,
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
  },
  iosSubmitBtn: {
    marginTop: spacing.sm,
  },
});
