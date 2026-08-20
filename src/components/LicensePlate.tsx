import type { PlateFormat } from '@/types/models';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, typography } from '@/theme';
import {
  getArabicPlateLetter,
  getLatinPlateLetter,
  parseLicensePlate,
} from '@/utils/licensePlate';

type LicensePlateProps = {
  plate: string;
  format?: PlateFormat;
  showCountryCode?: boolean;
  size?: 'small' | 'medium' | 'large';
};

export function LicensePlate({
  plate,
  format,
  showCountryCode = true,
  size = 'small',
}: LicensePlateProps) {
  const parsed = parseLicensePlate(plate, format);
  const { number, letter, arabicLetter, province } = parsed;
  const isCyclo = parsed.format === 'cyclomoteur' || format === 'cyclomoteur';
  const isSmall = size === 'small';
  const isLarge = size === 'large';

  const displayArabic = arabicLetter || (letter ? getArabicPlateLetter(letter) : 'أ');
  const displayLatin = letter || (arabicLetter ? getLatinPlateLetter(arabicLetter) : 'A');

  if (isCyclo) {
    return (
      <View
        style={[
          styles.container,
          isSmall && styles.containerSmall,
          isLarge && styles.containerLarge,
          !showCountryCode && styles.containerSimple,
        ]}
      >
        {showCountryCode && (
          <>
            <View
              style={[
                styles.leftSection,
                isSmall && styles.leftSectionSmall,
                isLarge && styles.leftSectionLarge,
              ]}
            >
              <Text
                style={[
                  styles.maText,
                  isSmall && styles.maTextSmall,
                  isLarge && styles.maTextLarge,
                ]}
              >
                MA
              </Text>
            </View>
            <View style={styles.verticalDivider} />
          </>
        )}

        {/* Cyclomoteur Number Section (Left) */}
        <View
          style={[
            styles.cycloNumberSection,
            isSmall && styles.sectionSmall,
            isLarge && styles.sectionLarge,
          ]}
        >
          <Text
            style={[
              styles.numberText,
              isSmall && styles.numberTextSmall,
              isLarge && styles.numberTextLarge,
            ]}
          >
            {number || '123456'}
          </Text>
        </View>

        <View style={styles.verticalDivider} />

        {/* Cyclomoteur Province/Region Section (Right) */}
        <View
          style={[
            styles.provinceSection,
            isSmall && styles.sectionSmall,
            isLarge && styles.sectionLarge,
          ]}
        >
          <Text
            style={[
              styles.provinceText,
              isSmall && styles.provinceTextSmall,
              isLarge && styles.provinceTextLarge,
            ]}
          >
            {province || '36'}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        isSmall && styles.containerSmall,
        isLarge && styles.containerLarge,
        !showCountryCode && styles.containerSimple,
      ]}
    >
      {showCountryCode && (
        <>
          <View
            style={[
              styles.leftSection,
              isSmall && styles.leftSectionSmall,
              isLarge && styles.leftSectionLarge,
            ]}
          >
            <Text
              style={[
                styles.maText,
                isSmall && styles.maTextSmall,
                isLarge && styles.maTextLarge,
              ]}
            >
              MA
            </Text>
          </View>
          <View style={styles.verticalDivider} />
        </>
      )}

      {/* Number Section */}
      <View
        style={[
          styles.numberSection,
          isSmall && styles.sectionSmall,
          isLarge && styles.sectionLarge,
        ]}
      >
        <Text
          style={[
            styles.numberText,
            isSmall && styles.numberTextSmall,
            isLarge && styles.numberTextLarge,
          ]}
        >
          {number || '123456'}
        </Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Letter Section (Stacked Arabic on top, line, Latin underneath) */}
      <View
        style={[
          styles.letterSection,
          isSmall && styles.sectionSmall,
          isLarge && styles.sectionLarge,
        ]}
      >
        <Text
          style={[
            styles.arabicText,
            isSmall && styles.arabicTextSmall,
            isLarge && styles.arabicTextLarge,
          ]}
        >
          {displayArabic}
        </Text>
        <View
          style={[
            styles.horizontalDivider,
            isSmall && styles.horizontalDividerSmall,
            isLarge && styles.horizontalDividerLarge,
          ]}
        />
        <Text
          style={[
            styles.latinText,
            isSmall && styles.latinTextSmall,
            isLarge && styles.latinTextLarge,
          ]}
        >
          {displayLatin}
        </Text>
      </View>

      <View style={styles.verticalDivider} />

      {/* Province Section */}
      <View
        style={[
          styles.provinceSection,
          isSmall && styles.sectionSmall,
          isLarge && styles.sectionLarge,
        ]}
      >
        <Text
          style={[
            styles.provinceText,
            isSmall && styles.provinceTextSmall,
            isLarge && styles.provinceTextLarge,
          ]}
        >
          {province || '36'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  cycloNumberSection: {
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 70,
  },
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
  containerSmall: {
    height: 28,
    borderRadius: 5,
    borderWidth: 1.2,
  },
  containerLarge: {
    height: 52,
    borderRadius: radii.md,
    borderWidth: 2,
    alignSelf: 'center',
  },
  containerSimple: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#F8FAFC',
  },
  leftSection: {
    width: 32,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    flexShrink: 0,
  },
  leftSectionSmall: {
    width: 22,
  },
  leftSectionLarge: {
    width: 44,
  },
  maText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: typography.weights.bold,
  },
  maTextSmall: {
    fontSize: 9,
  },
  maTextLarge: {
    fontSize: 16,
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
    minWidth: 50,
  },
  sectionSmall: {
    paddingHorizontal: 5,
    minWidth: 35,
  },
  sectionLarge: {
    paddingHorizontal: 16,
    minWidth: 80,
  },
  numberText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.5,
  },
  numberTextSmall: {
    fontSize: 11,
    letterSpacing: 0,
  },
  numberTextLarge: {
    fontSize: 20,
    letterSpacing: 1,
  },
  letterSection: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 32,
  },
  arabicText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: typography.weights.bold,
    lineHeight: 13,
  },
  arabicTextSmall: {
    fontSize: 9,
    lineHeight: 10,
  },
  arabicTextLarge: {
    fontSize: 16,
    lineHeight: 17,
  },
  horizontalDivider: {
    width: 18,
    height: 1.2,
    backgroundColor: '#111827',
    marginVertical: 1,
  },
  horizontalDividerSmall: {
    width: 14,
    height: 1,
    marginVertical: 0.5,
  },
  horizontalDividerLarge: {
    width: 24,
    height: 1.5,
    marginVertical: 2,
  },
  latinText: {
    color: '#111827',
    fontSize: 10,
    fontWeight: typography.weights.bold,
    lineHeight: 11,
  },
  latinTextSmall: {
    fontSize: 8,
    lineHeight: 8,
  },
  latinTextLarge: {
    fontSize: 13,
    lineHeight: 14,
  },
  provinceSection: {
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 35,
  },
  provinceText: {
    color: '#111827',
    fontSize: 15,
    fontWeight: typography.weights.bold,
  },
  provinceTextSmall: {
    fontSize: 11,
  },
  provinceTextLarge: {
    fontSize: 20,
  },
});
