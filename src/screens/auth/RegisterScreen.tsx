import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppInput } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { FutureAuthStackParamList } from '@/types';

import { AuthFormLayout } from './components/AuthFormLayout';
import { PasswordToggle } from './components/PasswordToggle';

type Props = NativeStackScreenProps<FutureAuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);

  const handleRegister = () => {
    navigation.replace('Login');
  };

  return (
    <AuthFormLayout
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Vous avez déjà un compte ?</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => navigation.replace('Login')}
            style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
          >
            <Text style={styles.linkText}>Se connecter</Text>
          </Pressable>
        </View>
      }
      subtitle="Créez votre espace personnel en quelques secondes."
      title="Créer un compte"
    >
      <AppInput
        autoCapitalize="words"
        autoComplete="name"
        label="Nom complet"
        onChangeText={setFullName}
        placeholder="Votre nom complet"
        required
        returnKeyType="next"
        textContentType="name"
        value={fullName}
      />

      <AppInput
        autoCapitalize="none"
        autoComplete="email"
        autoCorrect={false}
        keyboardType="email-address"
        label="Adresse e-mail"
        onChangeText={setEmail}
        placeholder="nom@exemple.com"
        required
        returnKeyType="next"
        textContentType="emailAddress"
        value={email}
      />

      <AppInput
        autoCapitalize="none"
        autoComplete="new-password"
        label="Mot de passe"
        onChangeText={setPassword}
        placeholder="Créez un mot de passe"
        required
        returnKeyType="next"
        rightAccessory={
          <PasswordToggle
            onPress={() => setPasswordVisible((current) => !current)}
            visible={passwordVisible}
          />
        }
        secureTextEntry={!passwordVisible}
        textContentType="newPassword"
        value={password}
      />

      <AppInput
        autoCapitalize="none"
        autoComplete="new-password"
        label="Confirmer le mot de passe"
        onChangeText={setConfirmPassword}
        onSubmitEditing={handleRegister}
        placeholder="Saisissez-le à nouveau"
        required
        returnKeyType="done"
        rightAccessory={
          <PasswordToggle
            onPress={() => setConfirmPasswordVisible((current) => !current)}
            visible={confirmPasswordVisible}
          />
        }
        secureTextEntry={!confirmPasswordVisible}
        textContentType="newPassword"
        value={confirmPassword}
      />

      <AppButton onPress={handleRegister} size="large" title="Créer mon compte" />
      <Text style={styles.demoNote}>
        En continuant, vous acceptez les futures conditions d’utilisation de Wra9i.
      </Text>
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  demoNote: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    textAlign: 'center',
  },
  footerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  footerText: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
  },
  linkButton: {
    borderRadius: radii.sm,
    paddingVertical: spacing.xs,
  },
  linkText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.6,
  },
});
