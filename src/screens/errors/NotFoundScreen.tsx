import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotFound'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const notFoundIllustration = require('../../assets/images/not-found-404-illustration-v1.png');

export function NotFoundScreen({ navigation }: Props) {
  const { height, width } = useWindowDimensions();
  const illustrationSize = Math.min(width - 48, height < 760 ? 270 : 340);

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.content}>
        <Image
          accessibilityLabel="Illustration 404 avec une voiture"
          resizeMode="contain"
          source={notFoundIllustration}
          style={{ height: illustrationSize, width: illustrationSize }}
        />

        <View style={styles.copy}>
          <Text style={styles.title}>Page introuvable</Text>
          <Text style={styles.description}>
            La page que vous recherchez n’existe pas{'\n'}ou a été déplacée.
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigation.replace('MainTabs', { screen: 'Dashboard' })
          }
          style={({ pressed }) => [
            styles.homeButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.white} name="home-outline" size={24} />
          <Text style={styles.homeButtonText}>Retour à l’accueil</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.replace('MainTabs', { screen: 'Dashboard' });
            }
          }}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color="#5A23E8" name="arrow-back" size={22} />
          <Text style={styles.backButtonText}>Retour en arrière</Text>
        </Pressable>
      </View>

      <NotFoundTabBar
        onAdd={() => navigation.navigate('ChooseVehicleType')}
        onDashboard={() =>
          navigation.replace('MainTabs', { screen: 'Dashboard' })
        }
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

function NotFoundTabBar({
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
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  copy: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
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
  homeButton: {
    alignItems: 'center',
    backgroundColor: '#5A23E8',
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    maxWidth: 460,
    minHeight: 58,
    paddingHorizontal: spacing.lg,
    width: '100%',
    ...shadows.card,
  },
  homeButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  backButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    padding: spacing.sm,
  },
  backButtonText: {
    color: '#5A23E8',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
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
  pressed: {
    opacity: 0.72,
  },
});
