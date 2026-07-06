import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, MenuRow, Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

export function MoreScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Plus</Text>
        <Text style={styles.subtitle}>
          Profil, réglages et informations utiles.
        </Text>
      </View>
      <AppCard padding="none" style={styles.card}>
        <MenuRow
          icon="person-outline"
          label="Profil"
          onPress={() => navigation.navigate('Profile')}
        />
        <Divider />
        <MenuRow
          icon="settings-outline"
          label="Paramètres"
          onPress={() => navigation.navigate('Settings')}
        />
        <Divider />
        <MenuRow
          icon="help-circle-outline"
          label="Aide / FAQ"
          onPress={() => navigation.navigate('HelpFAQ')}
        />
        <Divider />
        <MenuRow
          icon="mail-outline"
          label="Contact"
          onPress={() => navigation.navigate('Contact')}
        />
        <Divider />
        <MenuRow
          icon="information-circle-outline"
          label="À propos"
          onPress={() => navigation.navigate('About')}
        />
      </AppCard>
    </Screen>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
  },
  card: {
    overflow: 'hidden',
  },
  divider: {
    backgroundColor: 'rgba(13, 43, 69, 0.05)',
    height: 1.5,
    marginLeft: 68,
  },
});
