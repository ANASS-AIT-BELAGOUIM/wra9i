import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, AppInput, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleRegister() {
    // Fake auth for MVP
    navigation.replace('NotificationPermission');
  }

  return (
    <Screen hasTabBar={false}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Créer un compte</Text>
          <Text style={styles.subtitle}>Rejoignez Wra9i dès aujourd'hui</Text>
        </View>

        <View style={styles.form}>
          <AppInput
            label="Nom complet"
            onChangeText={setName}
            placeholder="Votre nom complet"
            value={name}
          />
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
            placeholder="Créez un mot de passe"
            secureTextEntry
            value={password}
          />
        </View>

        <AppButton onPress={handleRegister} style={styles.registerBtn} title="S'inscrire" />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Vous avez déjà un compte ? </Text>
          <Text
            onPress={() => navigation.navigate('Login')}
            style={styles.loginText}
          >
            Se connecter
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
  registerBtn: {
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
  loginText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
});
