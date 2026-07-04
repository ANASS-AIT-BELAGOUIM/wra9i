import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton, AppInput } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { FutureAuthStackParamList } from '@/types';

import { AuthFormLayout } from './components/AuthFormLayout';
import { PasswordToggle } from './components/PasswordToggle';

type Props = NativeStackScreenProps<FutureAuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleLogin = () => {
    navigation.replace('MainTabs', { screen: 'Dashboard' });
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Réinitialisation du mot de passe',
      'Cette fonctionnalité sera disponible lors de l’intégration de l’authentification.',
    );
  };

  return (
    <AuthFormLayout
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Vous n’avez pas de compte ?</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => navigation.navigate('Register')}
            style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
          >
            <Text style={styles.linkText}>Créer un compte</Text>
          </Pressable>
        </View>
      }
      subtitle="Connectez-vous pour retrouver vos véhicules et vos documents."
      title="Bon retour !"
    >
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
        autoComplete="current-password"
        label="Mot de passe"
        onChangeText={setPassword}
        placeholder="Votre mot de passe"
        required
        returnKeyType="done"
        rightAccessory={
          <PasswordToggle
            onPress={() => setPasswordVisible((current) => !current)}
            visible={passwordVisible}
          />
        }
        secureTextEntry={!passwordVisible}
        textContentType="password"
        value={password}
      />

      <Pressable
        accessibilityRole="button"
        hitSlop={8}
        onPress={handleForgotPassword}
        style={({ pressed }) => [styles.forgotButton, pressed && styles.pressed]}
      >
        <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
      </Pressable>

      <AppButton onPress={handleLogin} size="large" title="Se connecter" />
      <Text style={styles.demoNote}>Mode démonstration : aucune donnée n’est envoyée.</Text>
    </AuthFormLayout>
  );
}

const styles = StyleSheet.create({
  forgotButton: {
    alignSelf: 'flex-end',
    borderRadius: radii.sm,
    paddingVertical: spacing.xs,
  },
  forgotText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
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
