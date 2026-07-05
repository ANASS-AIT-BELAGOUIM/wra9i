import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

const dashboardHero = require('../../assets/images/dashboard-vehicle-hero-v1.png');

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type Accent = 'primary' | 'danger' | 'warning' | 'success';

type StatItem = {
  accent: Accent;
  action: string;
  icon: IoniconName;
  label: string;
  onPress: () => void;
  value: number;
};

const accentStyles: Record<Accent, { background: string; color: string }> = {
  primary: { background: colors.primarySoft, color: colors.primary },
  danger: { background: colors.dangerSoft, color: colors.danger },
  warning: { background: colors.warningSoft, color: '#F28C00' },
  success: { background: colors.successSoft, color: colors.success },
};

export function DashboardPopulatedScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { vehicle, vehicles } = useVehicle();

  const stats: StatItem[] = [
    {
      accent: 'primary',
      action: 'Voir mon véhicule',
      icon: 'car-sport',
      label: 'Total véhicules',
      onPress: () => navigation.navigate('MainTabs', { screen: 'Vehicles' }),
      value: vehicles.length,
    },
    {
      accent: 'danger',
      action: 'Voir les documents',
      icon: 'document-text',
      label: 'Documents expirés',
      onPress: () => navigation.navigate('MainTabs', { screen: 'Documents' }),
      value: 0,
    },
    {
      accent: 'warning',
      action: 'Voir les rappels',
      icon: 'time',
      label: 'Bientôt expirés',
      onPress: () => navigation.navigate('NotificationsList'),
      value: 0,
    },
    {
      accent: 'success',
      action: 'Voir les entretiens',
      icon: 'calendar',
      label: 'Entretiens',
      onPress: () => navigation.navigate('MaintenanceList'),
      value: 0,
    },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Ouvrir le profil"
          icon="menu-outline"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
        />

        <View accessibilityLabel="Wra9i" accessible style={styles.wordmark}>
          <Text style={styles.wordmarkPrimary}>Wra</Text>
          <Text style={styles.wordmarkAccent}>9i</Text>
        </View>

        <View style={styles.headerActions}>
          <HeaderButton
            accessibilityLabel="Rechercher"
            icon="search-outline"
            onPress={() => navigation.navigate('Search')}
          />
          <View>
            <HeaderButton
              accessibilityLabel="Ouvrir les notifications"
              icon="notifications-outline"
              onPress={() => navigation.navigate('NotificationsList')}
            />
            <View style={styles.notificationDot} />
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Image
          accessibilityLabel="Voiture sur une route devant la ville"
          accessible
          resizeMode="contain"
          source={dashboardHero}
          style={styles.hero}
        />

        <View style={styles.statsGrid}>
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('ExpensesList')}
          style={({ pressed }) => [styles.budgetCard, pressed && styles.pressed]}
        >
          <View style={styles.budgetCopy}>
            <Text style={styles.budgetLabel}>Dépenses ce mois</Text>
            <Text style={styles.budgetAmount}>0,00 DH</Text>
            <View style={styles.budgetTrend}>
              <Ionicons color={colors.success} name="checkmark-circle" size={18} />
              <Text style={styles.budgetTrendText}>Aucune dépense enregistrée</Text>
            </View>
            <View style={styles.budgetAction}>
              <Text style={styles.budgetActionText}>Voir les dépenses</Text>
              <Ionicons color={colors.primary} name="chevron-forward" size={17} />
            </View>
          </View>

          <View style={styles.budgetVisual}>
            <View style={styles.budgetRing}>
              <Text style={styles.ringValue}>0 DH</Text>
              <Text style={styles.ringLimit}>/ 2 000 DH</Text>
            </View>
            <Text style={styles.ringLabel}>Budget mensuel</Text>
          </View>
        </Pressable>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Rappels à venir</Text>
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => navigation.navigate('NotificationsList')}
          >
            <Text style={styles.seeAll}>Voir tout</Text>
          </Pressable>
        </View>

        <View style={styles.reminderCard}>
          <View style={styles.reminderIcon}>
            <Ionicons color={colors.primary} name="document-text-outline" size={27} />
          </View>
          <View style={styles.reminderCopy}>
            <Text style={styles.reminderTitle}>Ajoutez vos premiers documents</Text>
            <Text style={styles.reminderText}>
              Assurance, carte grise ou visite technique de votre {vehicle?.brand}{' '}
              {vehicle?.model}.
            </Text>
          </View>
          <Pressable
            accessibilityLabel="Ajouter un document"
            accessibilityRole="button"
            onPress={() => navigation.navigate('AddDocument')}
            style={({ pressed }) => [
              styles.reminderAddButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.white} name="add" size={22} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type HeaderButtonProps = {
  accessibilityLabel: string;
  icon: IoniconName;
  onPress: () => void;
};

function HeaderButton({ accessibilityLabel, icon, onPress }: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={27} />
    </Pressable>
  );
}

function StatCard({ accent, action, icon, label, onPress, value }: StatItem) {
  const accentStyle = accentStyles[accent];

  return (
    <Pressable
      accessibilityLabel={`${label} : ${value}. ${action}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
    >
      <View style={styles.statTopRow}>
        <View style={[styles.statIcon, { backgroundColor: accentStyle.background }]}>
          <Ionicons color={accentStyle.color} name={icon} size={25} />
        </View>
        <View style={styles.statCopy}>
          <Text numberOfLines={2} style={styles.statLabel}>
            {label}
          </Text>
          <Text style={[styles.statValue, { color: accentStyle.color }]}>{value}</Text>
        </View>
      </View>

      <View style={styles.statFooter}>
        <Text numberOfLines={1} style={styles.statAction}>
          {action}
        </Text>
        <Ionicons color={colors.text} name="chevron-forward" size={18} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.mdLg,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EEF3FA',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  notificationDot: {
    backgroundColor: colors.secondary,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    height: 12,
    position: 'absolute',
    right: 3,
    top: 1,
    width: 12,
  },
  wordmark: {
    alignItems: 'baseline',
    flexDirection: 'row',
  },
  wordmarkPrimary: {
    color: '#0D3764',
    fontSize: 34,
    fontWeight: typography.weights.bold,
    letterSpacing: -1.2,
  },
  wordmarkAccent: {
    color: colors.secondary,
    fontSize: 34,
    fontWeight: typography.weights.bold,
    letterSpacing: -1.2,
  },
  content: {
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  hero: {
    height: 190,
    marginBottom: -spacing.sm,
    marginTop: -spacing.sm,
    width: '100%',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.mdSm,
  },
  statCard: {
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexBasis: '46%',
    flexGrow: 1,
    gap: spacing.md,
    minHeight: 148,
    minWidth: 145,
    padding: spacing.md,
    ...shadows.soft,
  },
  statTopRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  statIcon: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  statCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  statLabel: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
    lineHeight: 16,
  },
  statValue: {
    fontSize: 27,
    fontWeight: typography.weights.bold,
    lineHeight: 31,
  },
  statFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'space-between',
    marginTop: 'auto',
  },
  statAction: {
    color: '#35567C',
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  budgetCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginTop: spacing.md,
    minHeight: 196,
    padding: spacing.md,
    ...shadows.soft,
  },
  budgetCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  budgetLabel: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  budgetAmount: {
    color: colors.text,
    fontSize: 27,
    fontWeight: typography.weights.bold,
    letterSpacing: -0.5,
  },
  budgetTrend: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  budgetTrendText: {
    color: colors.textMuted,
    flex: 1,
    fontSize: typography.sizes.caption,
  },
  budgetAction: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.xs,
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
  },
  budgetActionText: {
    color: '#35567C',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  budgetVisual: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  budgetRing: {
    alignItems: 'center',
    borderColor: '#E5EEFD',
    borderRadius: radii.round,
    borderTopColor: colors.primary,
    borderWidth: 9,
    height: 126,
    justifyContent: 'center',
    width: 126,
  },
  ringValue: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  ringLimit: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
    marginTop: spacing.xs,
  },
  ringLabel: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.mdSm,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.xs,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  seeAll: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  reminderCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    padding: spacing.md,
    ...shadows.soft,
  },
  reminderIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  reminderCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  reminderTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  reminderText: {
    color: '#7187A8',
    fontSize: typography.sizes.caption,
    lineHeight: 17,
  },
  reminderAddButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.round,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  pressed: {
    opacity: 0.72,
  },
});
