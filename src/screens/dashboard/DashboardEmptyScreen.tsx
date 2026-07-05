import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

const emptyDashboardImage = require('../../assets/images/dashboard-empty.png');

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type Accent = 'primary' | 'danger' | 'warning' | 'success';

type DashboardStat = {
  accent: Accent;
  action: string;
  icon: IoniconName;
  label: string;
  onPress: () => void;
};

const accentStyles: Record<Accent, { background: string; color: string }> = {
  primary: { background: colors.primarySoft, color: colors.primary },
  danger: { background: colors.dangerSoft, color: colors.danger },
  warning: { background: colors.warningSoft, color: '#F28C00' },
  success: { background: colors.successSoft, color: colors.success },
};

export function DashboardEmptyScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { width } = useWindowDimensions();
  const illustrationHeight = Math.min(270, Math.max(190, width * 0.56));

  const stats: DashboardStat[] = [
    {
      accent: 'primary',
      action: 'Ajouter un véhicule',
      icon: 'car-sport-outline',
      label: 'Total véhicules',
      onPress: () => navigation.navigate('ChooseVehicleType'),
    },
    {
      accent: 'danger',
      action: 'Voir les documents',
      icon: 'document-text-outline',
      label: 'Documents expirés',
      onPress: () => navigation.navigate('MainTabs', { screen: 'Documents' }),
    },
    {
      accent: 'warning',
      action: 'Voir les rappels',
      icon: 'time-outline',
      label: 'Bientôt expirés',
      onPress: () => navigation.navigate('NotificationsList'),
    },
    {
      accent: 'success',
      action: 'Voir les entretiens',
      icon: 'construct-outline',
      label: 'Entretiens',
      onPress: () => navigation.navigate('MaintenanceList'),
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
          accessibilityLabel="Voiture devant une liste de documents vide"
          accessible
          resizeMode="contain"
          source={emptyDashboardImage}
          style={[styles.illustration, { height: illustrationHeight }]}
        />

        <View style={styles.emptyCopy}>
          <Text style={styles.title}>Aucun véhicule</Text>
          <Text style={styles.description}>
            Vous n'avez ajouté aucun véhicule pour le moment.{'\n'}
            Ajoutez votre premier véhicule pour commencer à gérer vos documents,
            entretiens et dépenses.
          </Text>
        </View>

        <AppButton
          onPress={() => navigation.navigate('ChooseVehicleType')}
          rightIcon={<Ionicons color={colors.white} name="add" size={25} />}
          size="large"
          style={styles.primaryButton}
          title="Ajouter mon premier véhicule"
        />

        <View style={styles.statsGrid}>
          {stats.map((stat) => (
            <DashboardStatCard key={stat.label} {...stat} />
          ))}
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipIcon}>
            <Ionicons color={colors.primary} name="shield-checkmark-outline" size={32} />
          </View>
          <View style={styles.tipCopy}>
            <Text style={styles.tipTitle}>Ne manquez rien d'important</Text>
            <Text style={styles.tipText}>
              Ajoutez votre véhicule pour recevoir des rappels et ne jamais manquer une
              échéance.
            </Text>
          </View>
          <Ionicons color={colors.textMuted} name="chevron-forward" size={20} />
          <View style={styles.pagination}>
            <View style={[styles.pageDot, styles.pageDotActive]} />
            <View style={styles.pageDot} />
            <View style={styles.pageDot} />
          </View>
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

function DashboardStatCard({
  accent,
  action,
  icon,
  label,
  onPress,
}: DashboardStat) {
  const accentStyle = accentStyles[accent];

  return (
    <Pressable
      accessibilityLabel={`${label} : 0. ${action}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.statCard, pressed && styles.pressed]}
    >
      <View style={styles.statTopRow}>
        <View style={[styles.statIcon, { backgroundColor: accentStyle.background }]}>
          <Ionicons color={accentStyle.color} name={icon} size={25} />
        </View>
        <View style={styles.statCopy}>
          <Text numberOfLines={1} style={styles.statLabel}>
            {label}
          </Text>
          <Text style={[styles.statValue, { color: accentStyle.color }]}>0</Text>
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
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.mdLg,
  },
  illustration: {
    marginTop: spacing.xs,
    width: '100%',
  },
  emptyCopy: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: -spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: typography.weights.bold,
    letterSpacing: typography.letterSpacing.tight,
    lineHeight: 37,
    textAlign: 'center',
  },
  description: {
    color: '#7187A8',
    fontSize: typography.sizes.body,
    lineHeight: 23,
    maxWidth: 560,
    textAlign: 'center',
  },
  primaryButton: {
    borderRadius: radii.sm,
    marginBottom: spacing.xl,
    marginTop: spacing.mdLg,
    ...shadows.card,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    backgroundColor: colors.white,
    borderColor: '#EDF2F8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexBasis: '46%',
    flexGrow: 1,
    gap: spacing.mdLg,
    minHeight: 154,
    minWidth: 150,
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
    borderRadius: radii.round,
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
  tipCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EDF2F8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xl,
    minHeight: 132,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    position: 'relative',
    ...shadows.soft,
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  tipCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  tipTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  tipText: {
    color: '#7187A8',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  pagination: {
    bottom: spacing.sm,
    flexDirection: 'row',
    gap: spacing.sm,
    left: '50%',
    position: 'absolute',
  },
  pageDot: {
    backgroundColor: '#DCE6F5',
    borderRadius: radii.round,
    height: 7,
    width: 7,
  },
  pageDotActive: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.72,
  },
});
