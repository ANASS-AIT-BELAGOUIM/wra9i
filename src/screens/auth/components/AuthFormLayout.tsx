import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppHeader } from '@/components';
import { colors, spacing, typography } from '@/theme';

import { BrandMark } from './BrandMark';

type AuthFormLayoutProps = {
  children: ReactNode;
  footer: ReactNode;
  subtitle: string;
  title: string;
};

export function AuthFormLayout({
  children,
  footer,
  subtitle,
  title,
}: AuthFormLayoutProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandRow}>
            <BrandMark />
            <Text style={styles.brandName}>Wra9i</Text>
          </View>

          <AppHeader
            containerStyle={styles.header}
            eyebrow="Votre espace véhicule"
            subtitle={subtitle}
            title={title}
          />

          <AppCard padding="large" style={styles.formCard} variant="elevated">
            {children}
          </AppCard>

          <View style={styles.footer}>{footer}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  brandName: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  header: {
    marginBottom: spacing.lg,
    marginTop: spacing.xl,
  },
  formCard: {
    gap: spacing.md,
  },
  footer: {
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: spacing.xl,
  },
});
