import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Network from 'expo-network';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NoConnection'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export function NoConnectionScreen({ navigation }: Props) {
  const [retrying, setRetrying] = useState(false);

  const openDashboard = () => {
    navigation.replace('MainTabs', { screen: 'Dashboard' });
  };

  const retry = async () => {
    if (retrying) return;
    setRetrying(true);

    try {
      const state = await Network.getNetworkStateAsync();
      const online =
        state.isConnected !== false && state.isInternetReachable !== false;

      if (!online) {
        Alert.alert(
          'Toujours hors connexion',
          'Vérifiez votre Wi-Fi ou vos données mobiles, puis réessayez.',
        );
        return;
      }

      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        openDashboard();
      }
    } catch {
      Alert.alert(
        'Connexion non vérifiée',
        'Impossible de vérifier la connexion pour le moment.',
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.content}>
        <OfflineIllustration />

        <View style={styles.copy}>
          <Text style={styles.title}>Pas de connexion</Text>
          <Text style={styles.description}>
            Vérifiez votre connexion internet{'\n'}et réessayez.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: retrying, disabled: retrying }}
            disabled={retrying}
            onPress={() => void retry()}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
              retrying && styles.disabled,
            ]}
          >
            {retrying ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <Ionicons color={colors.white} name="refresh-outline" size={24} />
            )}
            <Text style={styles.retryText}>
              {retrying ? 'Vérification...' : 'Réessayer'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={openDashboard}
            style={({ pressed }) => [
              styles.offlineButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color="#5A23E8" name="stats-chart-outline" size={23} />
            <Text style={styles.offlineButtonText}>Voir hors ligne</Text>
          </Pressable>
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons color={colors.white} name="wifi-outline" size={29} />
          </View>
          <View style={styles.tipCopy}>
            <Text style={styles.tipTitle}>Conseils</Text>
            <Text style={styles.tipText}>
              Assurez-vous d’être connecté à un réseau Wi-Fi ou d’avoir les données
              mobiles activées.
            </Text>
          </View>
        </View>
      </View>

      <OfflineTabBar
        onAdd={() => navigation.navigate('ChooseVehicleType')}
        onDashboard={openDashboard}
        onDocuments={() =>
          navigation.replace('MainTabs', { screen: 'Documents' })
        }
        onProfile={() => navigation.replace('MainTabs', { screen: 'Profile' })}
        onVehicles={() =>
          navigation.replace('MainTabs', { screen: 'Vehicles' })
        }
      />
    </SafeAreaView>
  );
}

function OfflineIllustration() {
  return (
    <View style={styles.illustration}>
      <View style={[styles.cloud, styles.cloudLeft]} />
      <View style={[styles.cloud, styles.cloudRight]} />
      <View style={[styles.sparkle, styles.sparkleOne]} />
      <View style={[styles.sparkle, styles.sparkleTwo]} />
      <View style={styles.illustrationGlow}>
        <Ionicons color="#8057ED" name="wifi" size={145} />
        <View style={styles.offlineBadge}>
          <Ionicons color={colors.white} name="close" size={27} />
        </View>
      </View>
      <View style={styles.ground}>
        <View style={styles.plant}>
          <Ionicons color="#C6B7F7" name="leaf" size={42} />
        </View>
        <View style={styles.plant}>
          <Ionicons color="#C6B7F7" name="leaf-outline" size={46} />
        </View>
      </View>
    </View>
  );
}

function OfflineTabBar({
  onAdd,
  onDashboard,
  onDocuments,
  onProfile,
  onVehicles,
}: {
  onAdd: () => void;
  onDashboard: () => void;
  onDocuments: () => void;
  onProfile: () => void;
  onVehicles: () => void;
}) {
  return (
    <View style={styles.tabBar}>
      <TabItem icon="home-outline" label="Accueil" onPress={onDashboard} />
      <TabItem
        icon="car-sport-outline"
        label="Véhicules"
        onPress={onVehicles}
      />
      <Pressable onPress={onAdd} style={styles.addTab}>
        <View style={styles.addButton}>
          <Ionicons color={colors.white} name="add" size={36} />
        </View>
        <Text style={styles.tabLabel}>Ajouter</Text>
      </Pressable>
      <TabItem
        icon="document-text-outline"
        label="Documents"
        onPress={onDocuments}
      />
      <TabItem active icon="person-outline" label="Profil" onPress={onProfile} />
    </View>
  );
}

function TabItem({
  active = false,
  icon,
  label,
  onPress,
}: {
  active?: boolean;
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  const color = active ? '#5A23E8' : '#6D6C9B';

  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      <Ionicons color={color} name={icon} size={24} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  illustration: {
    alignItems: 'center',
    height: 300,
    justifyContent: 'center',
    maxWidth: 440,
    position: 'relative',
    width: '100%',
  },
  illustrationGlow: {
    alignItems: 'center',
    backgroundColor: '#F2EEFF',
    borderRadius: radii.round,
    height: 225,
    justifyContent: 'center',
    width: 225,
  },
  offlineBadge: {
    alignItems: 'center',
    backgroundColor: '#7040E8',
    borderColor: '#F2EEFF',
    borderRadius: radii.round,
    borderWidth: 4,
    bottom: 38,
    height: 48,
    justifyContent: 'center',
    position: 'absolute',
    width: 48,
  },
  cloud: {
    backgroundColor: '#EAE4FC',
    borderRadius: radii.round,
    height: 25,
    position: 'absolute',
    top: 28,
    width: 72,
  },
  cloudLeft: {
    left: '18%',
  },
  cloudRight: {
    right: '14%',
    top: 62,
    width: 62,
  },
  sparkle: {
    borderColor: '#A78BED',
    borderRadius: radii.xs,
    borderWidth: 3,
    height: 12,
    position: 'absolute',
    transform: [{ rotate: '45deg' }],
    width: 12,
  },
  sparkleOne: {
    left: '13%',
    top: 91,
  },
  sparkleTwo: {
    right: '16%',
    top: 112,
  },
  ground: {
    alignItems: 'flex-end',
    borderBottomColor: '#D8CEFA',
    borderBottomWidth: 3,
    bottom: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    position: 'absolute',
    width: '76%',
  },
  plant: {
    marginBottom: -4,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    color: '#111C74',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  description: {
    color: '#66639A',
    fontSize: typography.sizes.body,
    lineHeight: 24,
    textAlign: 'center',
  },
  actions: {
    gap: spacing.mdSm,
    maxWidth: 480,
    width: '100%',
  },
  retryButton: {
    alignItems: 'center',
    backgroundColor: '#5A23E8',
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    minHeight: 58,
    ...shadows.card,
  },
  retryText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  offlineButton: {
    alignItems: 'center',
    borderColor: '#7A4EF0',
    borderRadius: radii.sm,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    minHeight: 58,
  },
  offlineButtonText: {
    color: '#5A23E8',
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  tipCard: {
    alignItems: 'center',
    backgroundColor: '#F7F4FF',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
    maxWidth: 560,
    padding: spacing.md,
    width: '100%',
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: '#8C68ED',
    borderRadius: radii.round,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  tipCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  tipTitle: {
    color: '#262071',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  tipText: {
    color: '#66639A',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  tabBar: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: '#F0F0F6',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 78,
    paddingBottom: spacing.xs,
    ...shadows.soft,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    color: '#6D6C9B',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  tabLabelActive: {
    color: '#5A23E8',
  },
  addTab: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    justifyContent: 'flex-end',
    paddingBottom: spacing.sm,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 5,
    height: 60,
    justifyContent: 'center',
    marginTop: -22,
    width: 60,
    ...shadows.floating,
  },
  disabled: {
    opacity: 0.7,
  },
  pressed: {
    opacity: 0.72,
  },
});
