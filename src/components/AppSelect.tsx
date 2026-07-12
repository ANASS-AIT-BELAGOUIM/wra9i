import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, componentSizes, radii, spacing, typography } from '@/theme';

type AppSelectProps = {
  containerStyle?: StyleProp<ViewStyle>;
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  leftAccessory?: React.ReactNode;
};

export function AppSelect({
  containerStyle,
  label,
  error,
  helperText,
  required,
  value,
  onChange,
  options,
  placeholder = 'Sélectionner...',
  leftAccessory,
}: AppSelectProps) {
  const [modalVisible, setModalVisible] = useState(false);

  const handleSelect = (item: string) => {
    onChange(item);
    setModalVisible(false);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required ? <Text style={styles.required}> *</Text> : null}
        </Text>
      ) : null}

      <Pressable
        onPress={() => setModalVisible(true)}
        style={[
          styles.inputContainer,
          error ? styles.inputError : null,
        ]}
      >
        {leftAccessory ? <View style={styles.accessory}>{leftAccessory}</View> : null}
        <Text style={[styles.valueText, !value && styles.placeholderText]}>
          {value || placeholder}
        </Text>
        <View style={styles.accessory}>
          <Ionicons name="chevron-down" size={18} color={colors.textSecondary} />
        </View>
      </Pressable>

      {error ? (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : helperText ? (
        <Text style={styles.helper}>{helperText}</Text>
      ) : null}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalBackdrop} />
          </TouchableWithoutFeedback>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Sélectionner'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item, index) => `${item}-${index}`}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.optionItem, value === item && styles.optionItemSelected]}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={[styles.optionText, value === item && styles.optionTextSelected]}>
                    {item}
                  </Text>
                  {value === item && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContainer}
              initialNumToRender={20}
              maxToRenderPerBatch={20}
              windowSize={5}
            />
          </View>
        </View>
      </Modal>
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
  valueText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    paddingVertical: spacing.mdSm,
  },
  placeholderText: {
    color: colors.textSecondary,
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
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '80%',
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  closeButton: {
    padding: spacing.xs,
  },
  listContainer: {
    paddingVertical: spacing.sm,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  optionItemSelected: {
    backgroundColor: colors.backgroundSubtle,
  },
  optionText: {
    fontSize: typography.sizes.body,
    color: colors.text,
  },
  optionTextSelected: {
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
});
