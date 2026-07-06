import type { ViewStyle } from 'react-native';

import { colors } from './colors';

export const shadows = {
  none: {} satisfies ViewStyle,
  soft: {
    elevation: 2,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
  } satisfies ViewStyle,
  card: {
    elevation: 4,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
  } satisfies ViewStyle,
  floating: {
    elevation: 8,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
  } satisfies ViewStyle,
} as const;
