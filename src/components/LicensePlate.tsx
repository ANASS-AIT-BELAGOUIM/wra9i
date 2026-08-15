import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, typography } from '@/theme';
import { parseLicensePlate } from '@/utils/licensePlate';

type LicensePlateProps = {
  plate: string;
  showCountryCode?: boolean;
  size?: 'small' | 'medium';
};

export function LicensePlate({
  plate,
  showCountryCode = true,
  size = 'small',
}: LicensePlateProps) {
  const { number, letter, arabicLetter, province } = parseLicensePlate(plate);
  const isSmall = size === 'small';

  return (
    <View
      style={[
        styles.container,
        isSmall && styles.containerSmall,
        !showCountryCode && styles.containerSimple,
      ]}
    >
      {showCountryCode && (
        <>
          <View style={[styles.leftSection, isSmall && styles.leftSectionSmall]}>
            <Text style={[styles.maText, isSmall && styles.maTextSmall]}>MA</Text>
          </View>
          <View style={styles.verticalDivider} />
        </>
      )}

      {/* Number Section */}
      <View style={[styles.numberSection, isSmall && styles.sectionSmall]}>
        <Text style={[styles.numberText, isSmall && styles.numberTextSmall]}>
          {number || '00000'}
        </Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Letter Section (Stacked Arabic & Latin) */}
      <View style={[styles.letterSection, isSmall && styles.sectionSmall]}>
        <Text style={[styles.arabicText, isSmall && styles.arabicTextSmall]}>
          {arabicLetter || 'أ'}
        </Text>
        <View style={styles.horizontalDivider} />
        <Text style={[styles.latinText, isSmall && styles.latinTextSmall]}>
          {letter || 'A'}
        </Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Province Section */}
      <View style={[styles.provinceSection, isSmall && styles.sectionSmall]}>
        <Text style={[styles.provinceText, isSmall && styles.provinceTextSmall]}>
          {province || '00'}
        </Text>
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
    height: 34,
  },
  containerSmall: {
    height: 26,
    borderRadius: 5,
    borderWidth: 1.2,
  },
  containerSimple: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
  },
  leftSection: {
    width: 30,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 2,
    flexShrink: 0,
  },
  leftSectionSmall: {
    width: 22,
  },
  maText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: typography.weights.bold,
  },
  maTextSmall: {
    fontSize: 9,
  },
  verticalDivider: {
    width: 1.2,
    height: '100%',
    backgroundColor: '#111827',
    flexShrink: 0,
  },
  numberSection: {
    paddingHorizontal: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionSmall: {
    paddingHorizontal: 4,
  },
  numberText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: typography.weights.bold,
  },
  numberTextSmall: {
    fontSize: 11,
  },
  letterSection: {
    paddingHorizontal: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arabicText: {
    color: '#111827',
    fontSize: 11,
    fontWeight: typography.weights.bold,
    lineHeight: 12,
  },
  arabicTextSmall: {
    fontSize: 9,
    lineHeight: 9,
  },
  horizontalDivider: {
    width: '75%',
    height: 1.2,
    backgroundColor: '#111827',
    marginVertical: 1,
  },
  latinText: {
    color: '#111827',
    fontSize: 9,
    fontWeight: typography.weights.bold,
    lineHeight: 10,
  },
  latinTextSmall: {
    fontSize: 8,
    lineHeight: 8,
  },
  provinceSection: {
    paddingHorizontal: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  provinceText: {
    color: '#111827',
    fontSize: 14,
    fontWeight: typography.weights.bold,
  },
  provinceTextSmall: {
    fontSize: 11,
  },
});
