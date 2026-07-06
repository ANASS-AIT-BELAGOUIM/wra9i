import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import type { Vehicle } from '@/types/models';
import { vehicleName } from '@/utils/vehicle';

type VehiclePickerProps = {
  error?: string;
  onChange: (vehicleId: string) => void;
  value?: string;
  vehicles: Vehicle[];
};

export function VehiclePicker({
  error,
  onChange,
  value,
  vehicles,
}: VehiclePickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Véhicule <Text style={styles.required}>*</Text>
      </Text>
      <ScrollView
        contentContainerStyle={styles.options}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {vehicles.map((vehicle) => {
          const selected = vehicle.id === value;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              key={vehicle.id}
              onPress={() => onChange(vehicle.id)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Ionicons
                color={selected ? colors.primary : colors.textMuted}
                name="car-outline"
                size={20}
              />
              <View>
                <Text style={[styles.name, selected && styles.nameSelected]}>
                  {vehicleName(vehicle.brand, vehicle.model)}
                </Text>
                <Text style={styles.plate}>{vehicle.licensePlate}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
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
  options: {
    gap: spacing.sm,
  },
  option: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minWidth: 180,
    padding: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  name: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  nameSelected: {
    color: colors.primary,
  },
  plate: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    marginTop: spacing.xs,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
  },
});
