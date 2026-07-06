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
              style={({ pressed }) => [
                styles.option,
                selected && styles.optionSelected,
                pressed && styles.pressed,
              ]}
            >
              <View style={[styles.iconContainer, selected && styles.iconContainerSelected]}>
                <Ionicons
                  color={selected ? colors.primary : colors.textSecondary}
                  name="car-outline"
                  size={20}
                />
              </View>
              <View style={styles.details}>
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
    paddingVertical: spacing.xs, // avoid shadow clips
  },
  option: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md, // 16px corner radius
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.sm,
    minWidth: 190,
    padding: spacing.md,
  },
  optionSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  pressed: {
    transform: [{ scale: 0.97 }],
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.sm,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  iconContainerSelected: {
    backgroundColor: colors.white,
  },
  details: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  nameSelected: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  plate: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  error: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
  },
});
