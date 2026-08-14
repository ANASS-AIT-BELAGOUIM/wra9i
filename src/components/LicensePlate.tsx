import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, typography } from '@/theme';
import { parseLicensePlate } from '@/utils/licensePlate';

type LicensePlateProps = {
  plate: string;
  showCountryCode?: boolean;
};

export function LicensePlate({ plate, showCountryCode = true }: LicensePlateProps) {
  const { number, letter, arabicLetter, province } = parseLicensePlate(plate);

  return (
    <View style={[styles.container, !showCountryCode && styles.containerSimple]}>
      {showCountryCode && (
        <>
          <View style={styles.leftSection}>
            <Text style={styles.maText}>MA</Text>
          </View>
          <View style={styles.verticalDivider} />
        </>
      )}

      {/* Number Section */}
      <View style={styles.numberSection}>
        <Text style={styles.numberText}>{number || '00000'}</Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Letter Section (Stacked Arabic & Latin) */}
      <View style={styles.letterSection}>
        <Text style={styles.arabicText}>{arabicLetter || 'أ'}</Text>
        <View style={styles.horizontalDivider} />
        <Text style={styles.latinText}>{letter || 'A'}</Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Province Section */}
      <View style={styles.provinceSection}>
        <Text style={styles.provinceText}>{province || '00'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.sm,
    borderWidth: 1.5,
    borderColor: '#111827',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    height: 38,
  },
  containerSimple: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
  },
  leftSection: {
    width: 36,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 2,
    flexShrink: 0,
  },
  maText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: typography.weights.bold,
  },
  verticalDivider: {
    width: 1.5,
    height: '100%',
    backgroundColor: '#111827',
    flexShrink: 0,
  },
  numberSection: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  numberText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: typography.weights.bold,
  },
  letterSection: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arabicText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: typography.weights.bold,
    lineHeight: 13,
  },
  horizontalDivider: {
    width: '75%',
    height: 1.5,
    backgroundColor: '#111827',
    marginVertical: 1,
  },
  latinText: {
    color: '#111827',
    fontSize: 10,
    fontWeight: typography.weights.bold,
    lineHeight: 11,
  },
  provinceSection: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  provinceText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: typography.weights.bold,
  },
});
