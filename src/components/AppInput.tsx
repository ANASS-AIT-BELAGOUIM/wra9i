import { forwardRef, useState, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type AppInputProps = TextInputProps & {
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  error?: string;
  helperText?: string;
  hideFocusBorder?: boolean;
  textOnly?: boolean;
  inputContainerStyle?: StyleProp<ViewStyle>;
  leftAccessory?: ReactNode;
  required?: boolean;
  rightAccessory?: ReactNode;
};

type InputFocusEvent = Parameters<NonNullable<TextInputProps['onFocus']>>[0];
type InputBlurEvent = Parameters<NonNullable<TextInputProps['onBlur']>>[0];

export const AppInput = forwardRef<TextInput, AppInputProps>(
  (
    {
      containerStyle,
      editable = true,
      error,
      helperText,
      hideFocusBorder = false,
      textOnly = false,
      inputContainerStyle,
      label,
      leftAccessory,
      multiline,
      onBlur,
      onChangeText,
      onFocus,
      required,
      rightAccessory,
      style,
      ...props
    },
    ref,
  ) => {
    const [focused, setFocused] = useState(false);

    const handleFocus = (event: InputFocusEvent) => {
      setFocused(true);
      onFocus?.(event);
    };

    const handleBlur = (event: InputBlurEvent) => {
      setFocused(false);
      onBlur?.(event);
    };

    const handleChangeText = (text: string) => {
      if (textOnly) {
        const cleaned = text.replace(/[0-9]/g, '');
        onChangeText?.(cleaned);
      } else {
        onChangeText?.(text);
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

        <View
          style={[
            styles.inputContainer,
            focused && !hideFocusBorder && styles.inputFocused,
            error ? styles.inputError : null,
            !editable && styles.inputDisabled,
            multiline && styles.multilineContainer,
            inputContainerStyle,
          ]}
        >
          {leftAccessory ? <View style={styles.accessory}>{leftAccessory}</View> : null}
          <TextInput
            accessibilityState={{ disabled: !editable }}
            editable={editable}
            multiline={multiline}
            onBlur={handleBlur}
            onChangeText={handleChangeText}
            onFocus={handleFocus}
            placeholderTextColor={colors.textSecondary}
            ref={ref}
            style={[
              styles.input,
              { outlineStyle: 'none' } as any,
              multiline && styles.multilineInput,
              style,
            ]}
            {...props}
          />
          {rightAccessory ? <View style={styles.accessory}>{rightAccessory}</View> : null}
        </View>

        {error ? (
          <Text accessibilityLiveRegion="polite" style={styles.error}>
            {error}
          </Text>
        ) : helperText ? (
          <Text style={styles.helper}>{helperText}</Text>
        ) : null}
      </View>
    );
  },
);

AppInput.displayName = 'AppInput';

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    width: '100%',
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
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.input,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: componentSizes.input,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  inputFocused: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  inputError: {
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },
  inputDisabled: {
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  multilineContainer: {
    alignItems: 'flex-start',
    minHeight: 112,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
  },
  multilineInput: {
    minHeight: 108,
    textAlignVertical: 'top',
  },
  accessory: {
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
    minWidth: 20,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
  helper: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
  },
});
