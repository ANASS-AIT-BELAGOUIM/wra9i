import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppButton, AppCard, AppHeader, AppInput, Screen } from '@/components';
import { spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditProfile'>;

export function EditProfileScreen({ navigation }: Props) {
  const [firstName, setFirstName] = useState('Utilisateur');
  const [lastName, setLastName] = useState('Local');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  function handleSave() {
    setLoading(true);
    // MVP: Fake delay, no real save as there's no backend
    setTimeout(() => {
      setLoading(false);
      navigation.goBack();
    }, 500);
  }

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier le profil"
        align="center"
      />
      <View style={styles.content}>
        <AppCard padding="large" style={styles.formCard}>
          <AppInput
            label="Prénom"
            onChangeText={setFirstName}
            placeholder="Entrez votre prénom"
            value={firstName}
          />
          <AppInput
            label="Nom"
            onChangeText={setLastName}
            placeholder="Entrez votre nom"
            value={lastName}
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
            keyboardType="phone-pad"
            label="Numéro de téléphone"
            onChangeText={setPhone}
            placeholder="+212 6 00 00 00 00"
            value={phone}
          />
        </AppCard>
        <AppButton
          loading={loading}
          onPress={handleSave}
          style={styles.saveBtn}
          title="Enregistrer"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.xl,
  },
  formCard: {
    gap: spacing.md,
  },
  saveBtn: {
    marginTop: 'auto',
  },
});
