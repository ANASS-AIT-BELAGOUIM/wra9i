import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ServerError'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export function ServerErrorScreen({ navigation }: Props) {
  const [retrying, setRetrying] = useState(false);

  const openDashboard = () => {
    navigation.replace('MainTabs', { screen: 'Dashboard' });
  };

  const retry = () => {
    if (retrying) return;
    setRetrying(true);

    setTimeout(() => {
      setRetrying(false);
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        openDashboard();
      }
    }, 700);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.content}>
        <ServerIllustration />

        <View style={styles.copy}>
          <Text style={styles.title}>Une erreur est survenue</Text>
          <Text style={styles.description}>
            Nous n’avons pas pu effectuer{'\n'}
            cette action. Veuillez réessayer plus tard.
          </Text>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy: retrying, disabled: retrying }}
            disabled={retrying}
            onPress={retry}
            style={({ pressed }) => [
              styles.retryButton,
              pressed && styles.pressed,
              retrying && styles.disabled,
            ]}
          >
            <Ionicons
              color={colors.white}
              name={retrying ? 'hourglass-outline' : 'refresh-outline'}
              size={24}
            />
            <Text style={styles.retryText}>
              {retrying ? 'Nouvelle tentative...' : 'Réessayer'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={openDashboard}
            style={({ pressed }) => [
              styles.homeButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color="#5A23E8" name="home-outline" size={23} />
            <Text style={styles.homeButtonText}>Retour à l’accueil</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('SupportHelp')}
          style={({ pressed }) => [
            styles.helpCard,
            pressed && styles.pressed,
          ]}
        >
          <View style={styles.helpIcon}>
            <Ionicons color={colors.white} name="information-circle-outline" size={32} />
          </View>
          <View style={styles.helpCopy}>
            <Text style={styles.helpTitle}>Besoin d’aide ?</Text>
            <Text style={styles.helpText}>
              Si le problème persiste, n’hésitez pas à nous contacter.
            </Text>
          </View>
          <Ionicons color="#6D6C9B" name="chevron-forward" size={22} />
        </Pressable>
      </View>

      <ErrorTabBar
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

function ServerIllustration() {
  return (
    <View style={styles.illustration}>
      <View style={[styles.cloudDecoration, styles.cloudLeft]} />
      <View style={[styles.cloudDecoration, styles.cloudRight]} />
      <View style={[styles.sparkle, styles.sparkleOne]} />
      <View style={[styles.sparkle, styles.sparkleTwo]} />
      <View style={styles.illustrationGlow}>
        <Ionicons color="#B49AF4" name="cloud-outline" size={140} />
        <View style={styles.warningBadge}>
          <Ionicons color="#FF5364" name="warning" size={78} />
        </View>
      </View>
      <View style={styles.ground}>
        <Ionicons color="#C6B7F7" name="leaf" size={43} />
        <Ionicons color="#C6B7F7" name="leaf-outline" size={47} />
      </View>
    </View>
  );
}

function ErrorTabBar({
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
    height: 225,
    justifyContent: 'center',
    marginTop: spacing.lg,
    maxWidth: 440,
    position: 'relative',
    width: '100%',
  },
  illustrationGlow: {
    alignItems: 'center',
    backgroundColor: '#F3EFFF',
    borderRadius: radii.round,
    height: 165,
    justifyContent: 'center',
    width: 165,
  },
  warningBadge: {
    alignItems: 'center',
    bottom: 18,
    height: 78,
    justifyContent: 'center',
    position: 'absolute',
    width: 78,
  },
  cloudDecoration: {
    backgroundColor: '#EAE4FC',
    borderRadius: radii.round,
    height: 25,
    position: 'absolute',
    width: 70,
  },
  cloudLeft: {
    left: '18%',
    top: 24,
  },
  cloudRight: {
    right: '14%',
    top: 50,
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
    top: 74,
  },
  sparkleTwo: {
    right: '16%',
    top: 91,
  },
  ground: {
    alignItems: 'flex-end',
    borderBottomColor: '#D8CEFA',
    borderBottomWidth: 3,
    bottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    position: 'absolute',
    width: '76%',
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
  homeButton: {
    alignItems: 'center',
    borderColor: '#7A4EF0',
    borderRadius: radii.sm,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    minHeight: 58,
  },
  homeButtonText: {
    color: '#5A23E8',
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  helpCard: {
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
  helpIcon: {
    alignItems: 'center',
    backgroundColor: '#8C68ED',
    borderRadius: radii.round,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  helpCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  helpTitle: {
    color: '#262071',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  helpText: {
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
