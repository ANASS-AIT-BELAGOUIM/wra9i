import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';

type LicensePlateProps = {
  plate: string;
  showCountryCode?: boolean;
};

export function LicensePlate({ plate, showCountryCode = true }: LicensePlateProps) {
  // Try to format it as a Moroccan plate if it has dashes or spaces
  // Typical format: 12345-A-6 or 12345 | 11 | 33
  const formattedPlate = plate.replace(/-/g, ' | ').replace(/  +/g, ' ');

  return (
    <View style={[styles.container, !showCountryCode && styles.containerSimple]}>
      {showCountryCode && (
        <View style={styles.countryBlock}>
          <Ionicons name="star" color="#C1272D" size={10} style={styles.star} />
          <Text style={styles.countryText}>MA</Text>
        </View>
      )}
      <View style={[styles.plateBlock, !showCountryCode && styles.plateBlockSimple]}>
        <Text style={[styles.plateText, !showCountryCode && styles.plateTextSimple]}>{formattedPlate}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: radii.sm,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.white,
    alignSelf: 'flex-start',
  },
  countryBlock: {
    backgroundColor: '#0F52BA', // Moroccan plate blue
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  star: {
    marginBottom: 2,
  },
  countryText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  plateBlock: {
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  plateText: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    letterSpacing: 1,
  },
  containerSimple: {
    borderWidth: 0,
    backgroundColor: '#F8FAFC',
    alignSelf: 'flex-start',
    borderRadius: radii.sm,
  },
  plateBlockSimple: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  plateTextSimple: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    letterSpacing: 0.5,
  },
});
