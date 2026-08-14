import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, MenuRow, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

/**
 * Tab-level Profile screen.
 * Used as a bottom-tab screen without requiring NativeStackScreenProps.
 */
export function ProfileTabScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <Screen>
      <AppHeader title="Profil" align="center" />


      <AppCard padding="none" style={styles.menuCard}>
        <MenuRow
          icon="settings-outline"
          label="Paramètres"
          onPress={() => navigation.navigate('Settings')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="help-circle-outline"
          label="Aide / FAQ"
          onPress={() => navigation.navigate('HelpFAQ')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="chatbubble-ellipses-outline"
          label="Contact"
          onPress={() => navigation.navigate('Contact')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="information-circle-outline"
          label="À propos"
          onPress={() => navigation.navigate('About')}
        />
      </AppCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  menuCard: {
    overflow: 'hidden',
  },
  divider: {
    backgroundColor: 'rgba(13, 43, 69, 0.05)',
    height: 1.5,
    marginLeft: 68,
  },
});
