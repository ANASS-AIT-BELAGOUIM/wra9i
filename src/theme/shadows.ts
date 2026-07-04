import type { ViewStyle } from 'react-native';

import { colors } from './colors';

export const shadows = {
  none: {} satisfies ViewStyle,
  soft: {
    elevation: 2,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  } satisfies ViewStyle,
  card: {
    elevation: 3,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
  } satisfies ViewStyle,
  floating: {
    elevation: 6,
    shadowColor: colors.text,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
  } satisfies ViewStyle,
} as const;
