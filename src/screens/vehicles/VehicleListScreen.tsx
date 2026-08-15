import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppInput,
  DeleteVehicleModal,
  LicensePlate,
  Screen,
  VehicleOptionsModal,
} from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { vehicleName, vehicleTypeLabels } from '@/utils/vehicle';
import { vehicleTypeOptions } from '@/screens/vehicles/ChooseVehicleTypeScreen';

export function VehicleListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { documents, vehicles, deleteVehicle } = useAppData();
  const { notifications } = useNotifications();
  const [query, setQuery] = useState('');
  const [showFilterTabs, setShowFilterTabs] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedVehicleForOptions, setSelectedVehicleForOptions] = useState<{ id: string; name: string } | null>(null);
  const [vehicleToDelete, setVehicleToDelete] = useState<{ id: string; name: string } | null>(null);

  const handleMenuPress = (vehicleId: string, brand: string, model: string) => {
    const name = vehicleName(brand, model);
    setSelectedVehicleForOptions({ id: vehicleId, name });
  };

  /* eslint-disable @typescript-eslint/no-require-imports */
  const emptyImage = require('@/assets/images/vehicles-empty-hero.png') as number;
  /* eslint-enable @typescript-eslint/no-require-imports */

  const visibleVehicles = useMemo(() => {
    let result = vehicles;
    if (selectedType !== 'all') {
      result = result.filter((v) => v.type === selectedType);
    }
    const normalized = query.trim().toLocaleLowerCase('fr');
    if (!normalized) return result;

    return result.filter((vehicle) =>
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
  }, [query, vehicles, selectedType]);

  return (
    <Screen scroll={false}>
      {/* ── Top Header Row ── */}
      <View style={styles.topHeader}>
        <Text style={styles.headerTitle}>Mes véhicules</Text>

        <View style={styles.headerRight}>
          <Pressable
            accessibilityLabel="Recherche"
            onPress={() => navigation.navigate('GlobalSearch')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="search-outline" size={20} />
          </Pressable>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={() => navigation.navigate('NotificationsList')}
            style={styles.headerIconBtn}
          >
            <Ionicons color={colors.text} name="notifications-outline" size={20} />
            {notifications.filter((n) => n.status === 'unread').length > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {notifications.filter((n) => n.status === 'unread').length > 99
                    ? '99+'
                    : notifications.filter((n) => n.status === 'unread').length}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      {vehicles.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.emptyContainer}>
            <Image resizeMode="contain" source={emptyImage} style={styles.emptyImage} />
            <Text style={styles.emptyTitle}>Aucun véhicule</Text>
            <Text style={styles.emptyDescription}>
              Ajoutez un véhicule pour commencer à gérer vos documents.
            </Text>
            <AppButton
              onPress={() => navigation.navigate('ChooseVehicleType')}
              title="Ajouter un véhicule"
              leftIcon={<Ionicons name="add" size={20} color={colors.white} />}
              style={styles.emptyBtn}
            />
          </View>
        </ScrollView>
      ) : (
        <View style={styles.content}>
          <View style={styles.searchRow}>
            <View style={styles.searchInput}>
              <AppInput
                hideFocusBorder
                leftAccessory={<Ionicons color={colors.textSecondary} name="search-outline" size={18} />}
                onChangeText={setQuery}
                placeholder="Rechercher un véhicule..."
                value={query}
              />
            </View>
            <Pressable
              accessibilityLabel="Filtrer"
              onPress={() => setShowFilterTabs((v) => !v)}
              style={[
                styles.filterBtn,
                (showFilterTabs || selectedType !== 'all') && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                color={showFilterTabs || selectedType !== 'all' ? colors.primary : colors.textSecondary}
                name="options-outline"
                size={20}
              />
            </Pressable>
          </View>

          {showFilterTabs ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
              <Pressable
                onPress={() => setSelectedType('all')}
                style={[styles.pill, selectedType === 'all' && styles.pillActive]}
              >
                <Text style={[styles.pillText, selectedType === 'all' && styles.pillTextActive]}>Tous ({vehicles.length})</Text>
              </Pressable>
              {vehicleTypeOptions.map((opt) => {
                const count = vehicles.filter((v) => v.type === opt.type).length;
                return (
                  <Pressable
                    key={opt.type}
                    onPress={() => setSelectedType(opt.type)}
                    style={[styles.pill, selectedType === opt.type && styles.pillActive]}
                  >
                    <Text style={[styles.pillText, selectedType === opt.type && styles.pillTextActive]}>
                      {vehicleTypeLabels[opt.type]} ({count})
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {visibleVehicles.map((vehicle) => {
              const vehicleDocs = documents.filter((d) => d.vehicleId === vehicle.id);
              const expiredCount = vehicleDocs.filter((d) => d.status === 'expired').length;
              const expiringSoonCount = vehicleDocs.filter((d) => d.status === 'expiringSoon').length;
              const typeOption = vehicleTypeOptions.find((o) => o.type === vehicle.type);

              return (
                <AppCard key={vehicle.id} style={styles.card}>
                  <Pressable
                    onPress={() => navigation.navigate('VehicleDetails', { vehicleId: vehicle.id })}
                    style={styles.cardClickableContent}
                  >
                    <View style={styles.cardHeader}>
                      <View style={styles.imageWrapper}>
                        {vehicle.photo ? (
                          <Image source={{ uri: vehicle.photo }} style={styles.vehicleImage} />
                        ) : typeOption ? (
                          <View style={[styles.placeholderImage, { backgroundColor: typeOption.bgColor }]}>
                            <Image source={typeOption.image} style={styles.type3dImage} />
                          </View>
                        ) : (
                          <View style={styles.placeholderImage}>
                            <Ionicons name="car-sport-outline" size={40} color={colors.white} />
                          </View>
                        )}
                      </View>

                      <View style={styles.cardCopy}>
                        <View style={styles.titleRow}>
                          <Text numberOfLines={1} style={styles.vehicleTitle}>
                            {vehicleName(vehicle.brand, vehicle.model)}
                          </Text>
                        </View>

                        <LicensePlate plate={vehicle.licensePlate} />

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
                      <Metric label="Documents expirés" value={`${expiredCount}`} tone="danger" icon="document-text" />
                      <Metric label="Bientôt expirés" value={`${expiringSoonCount}`} tone="warning" icon="time-outline" />
                    </View>
                  </Pressable>

                  <Pressable
                    hitSlop={12}
                    style={styles.cardMenuBtnAbsolute}
                    onPress={() => handleMenuPress(vehicle.id, vehicle.brand, vehicle.model)}
                  >
                    <Ionicons name="ellipsis-vertical" size={18} color={colors.textSecondary} />
                  </Pressable>
                </AppCard>
              );
            })}
            <View style={styles.listFooter}>
              <View style={styles.footerLine} />
              <Text style={styles.listFooterText}>{visibleVehicles.length} véhicules</Text>
              <View style={styles.footerLine} />
            </View>
          </ScrollView>
        </View>
      )}

      <VehicleOptionsModal
        visible={!!selectedVehicleForOptions}
        vehicleName={selectedVehicleForOptions?.name ?? ''}
        onClose={() => setSelectedVehicleForOptions(null)}
        onEdit={() => {
          if (selectedVehicleForOptions) {
            navigation.navigate('EditVehicle', { vehicleId: selectedVehicleForOptions.id });
          }
        }}
        onDelete={() => {
          if (selectedVehicleForOptions) {
            setVehicleToDelete(selectedVehicleForOptions);
          }
        }}
      />

      <DeleteVehicleModal
        visible={!!vehicleToDelete}
        vehicleName={vehicleToDelete?.name ?? ''}
        onCancel={() => setVehicleToDelete(null)}
        onConfirm={() => {
          if (vehicleToDelete) {
            void deleteVehicle(vehicleToDelete.id);
            setVehicleToDelete(null);
          }
        }}
      />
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
        <Text numberOfLines={1} style={styles.metricLabel}>{label}</Text>
      </View>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notifBadge: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: 9,
    borderWidth: 1.5,
    height: 18,
    justifyContent: 'center',
    minWidth: 18,
    paddingHorizontal: 3,
    position: 'absolute',
    right: -3,
    top: -3,
  },
  notifBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
  topHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerIconBtn: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    height: 38,
    justifyContent: 'center',
    position: 'relative',
    width: 38,
  },
  content: {
    flex: 1,
    gap: spacing.md,
  },
  searchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
  },
  filterBtn: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  tabsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: 2,
  },
  pill: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: 20,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pillActive: {
    backgroundColor: colors.primary,
  },
  pillText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: typography.weights.medium,
    lineHeight: 16,
  },
  pillTextActive: {
    color: colors.white,
    fontWeight: typography.weights.semibold,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  card: {
    padding: spacing.md,
    position: 'relative',
  },
  cardClickableContent: {
    width: '100%',
  },
  cardMenuBtnAbsolute: {
    padding: spacing.xs,
    position: 'absolute',
    right: spacing.sm,
    top: spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  imageWrapper: {
    height: 80,
    position: 'relative',
    width: 80,
  },
  vehicleImage: {
    borderRadius: 8,
    height: '100%',
    width: '100%',
  },
  placeholderImage: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 8,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
    overflow: 'hidden',
  },
  type3dImage: {
    width: 68,
    height: 68,
    resizeMode: 'contain',
  },
  activeBadge: {
    backgroundColor: '#006233',
    borderRadius: 4,
    bottom: 4,
    left: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    position: 'absolute',
  },
  activeBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  cardCopy: {
    flex: 1,
    gap: 4,
  },
  titleRow: {
    paddingRight: spacing.lg,
  },
  vehicleTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  metaRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: 2,
  },
  metaItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 2,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  metricsRow: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    marginTop: spacing.md,
    paddingTop: spacing.md,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  metricLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  metricValue: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    marginTop: 2,
  },
  listFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginVertical: spacing.md,
  },
  footerLine: {
    backgroundColor: colors.border,
    flex: 1,
    height: 1,
  },
  listFooterText: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
  },
  emptyScroll: {
    flexGrow: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  emptyImage: {
    height: 120,
    marginBottom: spacing.md,
    width: 160,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
  },
  emptyDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: 20,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  emptyBtn: {
    width: '100%',
  },
});
