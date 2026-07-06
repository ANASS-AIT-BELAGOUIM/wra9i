import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

type ScreenProps = {
  children: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  scroll?: boolean;
  scrollProps?: Omit<ScrollViewProps, 'contentContainerStyle'>;
  hasTabBar?: boolean;
};

export function Screen({
  children,
  contentStyle,
  scroll = true,
  scrollProps,
  hasTabBar = true, // By default, assume it might have tab bar, giving breathing room
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  
  // Tab bar height is 68 + spacing.md (16) = 84.
  // Add another spacing.xl (32) for padding above it.
  const paddingBottomVal = hasTabBar 
    ? 96 + insets.bottom 
    : spacing.xl + insets.bottom;

  const bottomInset = { paddingBottom: paddingBottomVal };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, bottomInset, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          {...scrollProps}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, bottomInset, styles.flex, contentStyle]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: spacing.mdLg, // 20px gap for premium layout
    padding: spacing.mdLg, // 20px padding for screen margins
  },
  flex: {
    flex: 1,
  },
});
