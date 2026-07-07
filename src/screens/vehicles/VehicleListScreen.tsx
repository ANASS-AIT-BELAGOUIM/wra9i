import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
  LicensePlate,
  Screen,
  StateView,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';

export function VehicleListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { documents, expenses, maintenance, vehicles } = useAppData();
  const { notifications } = useNotifications();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');

  const emptyImage = require('@/assets/images/vehicles-empty-hero.png') as number;

  const activeVehiclesCount = vehicles.length; // Simplified active logic
  const inactiveVehiclesCount = 0; // Simplified inactive logic

  const visibleVehicles = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    let filtered = vehicles;
    
    if (filter === 'active') filtered = filtered; // Since all are active for now
    if (filter === 'inactive') filtered = [];

    if (!normalized) return filtered;
    
    return filtered.filter((vehicle) =>
      [
        vehicle.brand,
        vehicle.model,
        vehicle.licensePlate,
        vehicleTypeLabels[vehicle.type],
      ]
        .join(' ')
        .toLocaleLowerCase('fr')
        .includes(normalized),
    );
  }, [query, vehicles, filter]);

  return (
    <Screen>
      <AppHeader
        leftAction={
          <Pressable accessibilityLabel="Menu">
            <Ionicons color={colors.text} name="menu-outline" size={24} />
          </Pressable>
        }
        action={
          <Pressable
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
          >
            <View>
              <Ionicons color={colors.text} name="notifications-outline" size={22} />
              {notifications.length > 0 ? (
                <View style={styles.notifDot} />
              ) : null}
            </View>
          </Pressable>
        }
        title="Mes véhicules"
        align="center"
      />

      {vehicles.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.emptyContainer}>
            <Image resizeMode="contain" source={emptyImage} style={styles.emptyImage} />
            <Text style={styles.emptyTitle}>Aucun véhicule</Text>
            <Text style={styles.emptyDescription}>
              Vous n'avez pas encore ajouté de véhicule.{'\n'}
              Ajoutez votre premier véhicule pour commencer{'\n'}
              à gérer vos documents, entretiens et dépenses.
            </Text>
            <AppButton
              onPress={() => navigation.navigate('ChooseVehicleType')}
              title="Ajouter mon premier véhicule"
              leftIcon={<Ionicons name="add" size={20} color={colors.white} />}
              style={styles.emptyBtn}
            />
            <AppButton
              onPress={() => {}}
              title="Découvrir l'application"
              variant="outline"
              leftIcon={<Ionicons name="car-sport-outline" size={20} color={colors.primary} />}
              style={styles.emptyBtn}
            />
            
            <View style={styles.emptyAlert}>
              <View style={styles.alertIconBlock}>
                <Ionicons name="bulb-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.alertCopy}>
                <Text style={styles.alertTitle}>Pourquoi ajouter un véhicule ?</Text>
                <Text style={styles.alertDesc}>
                  Gérez facilement vos documents, recevez des rappels d'entretien et suivez vos dépenses.
                </Text>
              </View>
            </View>
            <View style={styles.carouselDots}>
              <View style={[styles.dot, styles.dotActive]} />
              <View style={styles.dot} />
              <View style={styles.dot} />
            </View>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.content}>
          <View style={styles.searchRow}>
            <AppInput
              containerStyle={styles.searchInput}
              leftAccessory={<Ionicons color={colors.textSecondary} name="search-outline" size={18} />}
              onChangeText={setQuery}
              placeholder="Rechercher un véhicule..."
              value={query}
            />
            <Pressable style={styles.filterBtn}>
              <Ionicons name="options-outline" size={20} color={colors.text} />
            </Pressable>
          </View>

          <AppCard style={styles.summaryCard}>
            <View style={styles.summaryIconBlock}>
              <Ionicons name="car-sport" size={24} color={colors.primary} />
            </View>
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryLabel}>Total véhicules</Text>
              <Text style={styles.summaryValue}>{vehicles.length}</Text>
            </View>
            <AppButton
              title="Ajouter un véhicule"
              variant="ghost"
              onPress={() => navigation.navigate('ChooseVehicleType')}
              leftIcon={
                <View style={styles.addBtnIcon}>
                  <Ionicons name="add" size={16} color={colors.white} />
                </View>
              }
              style={styles.addGhostBtn}
              textStyle={styles.addGhostBtnText}
            />
          </AppCard>

          <View style={styles.tabsRow}>
            <FilterPill
              active={filter === 'all'}
              label={`Tous (${vehicles.length})`}
              onPress={() => setFilter('all')}
            />
            <FilterPill
              active={filter === 'active'}
              label={`Actifs (${activeVehiclesCount})`}
              onPress={() => setFilter('active')}
            />
            <FilterPill
              active={filter === 'inactive'}
              label={`Inactifs (${inactiveVehiclesCount})`}
              onPress={() => setFilter('inactive')}
            />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {visibleVehicles.map((vehicle) => {
              const docCount = documents.filter((d) => d.vehicleId === vehicle.id).length;
              const maintCount = maintenance.filter((m) => m.vehicleId === vehicle.id).length;
              const expTotal = expenses
                .filter((e) => e.vehicleId === vehicle.id)
                .reduce((total, e) => total + e.amount, 0);

              return (
                <AppCard
                  key={vehicle.id}
                  onPress={() => navigation.navigate('VehicleDetails', { vehicleId: vehicle.id })}
                  style={styles.card}
                >
                  <View style={styles.cardHeader}>
                    <View style={styles.imageWrapper}>
                      {vehicle.photo ? (
                        <Image source={{ uri: vehicle.photo }} style={styles.vehicleImage} />
                      ) : (
                        <View style={styles.placeholderImage}>
                          <Ionicons name="car-sport-outline" size={40} color={colors.white} />
                        </View>
                      )}
                      <View style={styles.activeBadge}>
                        <Text style={styles.activeBadgeText}>Actif</Text>
                      </View>
                    </View>

                    <View style={styles.cardCopy}>
                      <View style={styles.titleRow}>
                        <Text numberOfLines={1} style={styles.vehicleTitle}>
                          {vehicleName(vehicle.brand, vehicle.model)}
                        </Text>
                        <Pressable hitSlop={12} style={styles.menuBtn}>
                          <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
                        </Pressable>
                      </View>
                      
                      <LicensePlate plate={vehicle.licensePlate} showCountryCode={false} />
                      
                      <View style={styles.metaRow}>
                        {vehicle.year ? (
                          <View style={styles.metaItem}>
                            <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                            <Text style={styles.metaText}>{vehicle.year}</Text>
                          </View>
                        ) : null}
                        {vehicle.fuelType ? (
                          <View style={styles.metaItem}>
                            <Ionicons name="water-outline" size={14} color={colors.textSecondary} />
                            <Text style={styles.metaText}>{vehicle.fuelType}</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                  </View>

                  <View style={styles.metricsRow}>
                    <Metric label="Docs expirés" value="0" tone="danger" icon="document-text" />
                    <Metric label="Bientôt expirés" value="0" tone="warning" icon="time-outline" />
                    <Metric label="Entretiens" value={`${maintCount}`} tone="success" icon="construct" />
                    <Metric label="Dépenses" value={`${expTotal.toFixed(0)} DH`} tone="info" icon="wallet" />
                  </View>
                </AppCard>
              );
            })}
            <View style={styles.listFooter}>
              <Text style={styles.listFooterText}>{vehicles.length} véhicules</Text>
            </View>
          </ScrollView>
        </View>
      )}
    </Screen>
  );
}

function FilterPill({ active, label, onPress }: { active: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active && styles.pillActive]}
    >
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Metric({ label, value, tone, icon }: { label: string; value: string; tone: 'danger' | 'warning' | 'success' | 'info'; icon: React.ComponentProps<typeof Ionicons>['name'] }) {
  const colorMap = {
    danger: colors.danger,
    warning: colors.warning,
    success: colors.success,
    info: colors.primary,
  };
  const color = colorMap[tone];
  
  return (
    <View style={styles.metric}>
      <View style={styles.metricHeader}>
        <Ionicons name={icon} size={12} color={color} />
        <Text style={styles.metricLabel}>{label}</Text>
      </View>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notifDot: {
    backgroundColor: colors.success,
    borderRadius: 4,
    height: 8,
    position: 'absolute',
    right: 2,
    top: 0,
    width: 8,
    borderWidth: 1.5,
    borderColor: colors.background,
  },
  content: {
    flex: 1,
    gap: spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
  },
  filterBtn: {
    width: componentSizes.input,
    height: componentSizes.input,
    backgroundColor: colors.white,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radii.lg,
  },
  summaryIconBlock: {
    width: 48,
    height: 48,
    borderRadius: radii.round,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryCopy: {
    flex: 1,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  summaryValue: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  addGhostBtn: {
    paddingHorizontal: 0,
  },
  addGhostBtnText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  addBtnIcon: {
    backgroundColor: colors.primary,
    borderRadius: radii.round,
    padding: 2,
    marginRight: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: radii.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pillText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  pillTextActive: {
    color: colors.white,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  card: {
    padding: spacing.md,
    gap: spacing.md,
    borderRadius: radii.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  imageWrapper: {
    width: 120,
    height: 90,
    borderRadius: radii.md,
    overflow: 'hidden',
    backgroundColor: colors.border,
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#b0b8c1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
  },
  activeBadgeText: {
    color: colors.success,
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  cardCopy: {
    flex: 1,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  vehicleTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    flex: 1,
  },
  menuBtn: {
    padding: 2,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  metricsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(13, 43, 69, 0.06)',
    paddingTop: spacing.md,
    justifyContent: 'space-between',
  },
  metric: {
    alignItems: 'center',
    gap: 4,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  metricValue: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  listFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  listFooterText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    paddingHorizontal: spacing.md,
    position: 'relative',
  },
  emptyScroll: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyImage: {
    width: '100%',
    height: 200,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  emptyBtn: {
    width: '100%',
    marginBottom: spacing.sm,
  },
  emptyAlert: {
    flexDirection: 'row',
    backgroundColor: '#F7F9FC',
    borderRadius: radii.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    alignItems: 'center',
    gap: spacing.md,
  },
  alertIconBlock: {
    backgroundColor: colors.primarySoft,
    width: 48,
    height: 48,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertCopy: {
    flex: 1,
  },
  alertTitle: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  alertDesc: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  carouselDots: {
    flexDirection: 'row',
    gap: 6,
    marginTop: spacing.md,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
});

