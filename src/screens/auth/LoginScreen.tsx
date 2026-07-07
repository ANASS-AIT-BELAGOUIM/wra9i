import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, AppInput, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleLogin() {
    // Fake auth for MVP
    navigation.replace('NotificationPermission');
  }

  return (
    <Screen hasTabBar={false}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Bon retour,</Text>
          <Text style={styles.subtitle}>Connectez-vous pour continuer</Text>
        </View>

        <View style={styles.form}>
          <AppInput
            autoCapitalize="none"
            keyboardType="email-address"
            label="Email"
            onChangeText={setEmail}
            placeholder="votre@email.com"
            value={email}
          />
          <AppInput
            label="Mot de passe"
            onChangeText={setPassword}
            placeholder="Votre mot de passe"
            secureTextEntry
            value={password}
          />
          <Text style={styles.forgotPassword}>Mot de passe oublié ?</Text>
        </View>

        <AppButton onPress={handleLogin} style={styles.loginBtn} title="Se connecter" />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Pas encore de compte ? </Text>
          <Text
            onPress={() => navigation.navigate('Register')}
            style={styles.registerText}
          >
            S'inscrire
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  header: {
    marginBottom: spacing.xxl,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.largeTitle,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
  },
  form: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  forgotPassword: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    textAlign: 'right',
  },
  loginBtn: {
    marginBottom: spacing.xxl,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  footerText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
  },
  registerText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
});
