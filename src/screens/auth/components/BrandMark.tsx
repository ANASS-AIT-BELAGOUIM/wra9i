import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, shadows, typography } from '@/theme';

type BrandMarkProps = {
  size?: 'small' | 'large';
};

export function BrandMark({ size = 'small' }: BrandMarkProps) {
  const isLarge = size === 'large';

  return (
    <View style={[styles.mark, isLarge ? styles.largeMark : styles.smallMark]}>
      <Text style={[styles.letter, isLarge ? styles.largeLetter : styles.smallLetter]}>W</Text>
      <View style={[styles.accent, isLarge ? styles.largeAccent : styles.smallAccent]} />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    position: 'relative',
    ...shadows.card,
  },
  smallMark: {
    borderRadius: radii.md,
    height: 52,
    width: 52,
  },
  largeMark: {
    borderRadius: radii.xl,
    height: 116,
    width: 116,
  },
  letter: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  smallLetter: {
    fontSize: 28,
    lineHeight: 34,
  },
  largeLetter: {
    fontSize: 60,
    lineHeight: 68,
  },
  accent: {
    backgroundColor: colors.secondary,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 3,
    position: 'absolute',
  },
  smallAccent: {
    bottom: -3,
    height: 17,
    right: -3,
    width: 17,
  },
  largeAccent: {
    bottom: -5,
    height: 30,
    right: -5,
    width: 30,
  },
});
