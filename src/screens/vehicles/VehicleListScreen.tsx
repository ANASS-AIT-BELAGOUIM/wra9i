import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components';
import { useVehicle, type Vehicle } from '@/context/VehicleContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

const emptyHero = require('../../assets/images/vehicles-empty-hero-v1.png');
const vehicleImages: Record<VehicleType, number> = {
  Camion: require('../../assets/images/vehicle-type-truck-3d-v1.png'),
  Moto: require('../../assets/images/vehicle-type-moto-3d-v1.png'),
  Taxi: require('../../assets/images/vehicle-type-taxi-3d-v1.png'),
  Voiture: require('../../assets/images/vehicle-type-car-3d-v1.png'),
};

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type Filter = 'all' | 'active' | 'inactive';

export function VehicleListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { deleteVehicle, vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [actionVehicle, setActionVehicle] = useState<Vehicle | null>(null);
  const [deleteConfirmationVisible, setDeleteConfirmationVisible] =
    useState(false);

  const filteredVehicles = useMemo(() => {
    if (filter === 'inactive') {
      return [];
    }

    const normalizedQuery = query.trim().toLocaleLowerCase('fr');

    if (!normalizedQuery) {
      return vehicles;
    }

    return vehicles.filter((vehicle) =>
      `${vehicle.brand} ${vehicle.model} ${vehicle.registration}`
        .toLocaleLowerCase('fr')
        .includes(normalizedQuery),
    );
  }, [filter, query, vehicles]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <VehicleHeader />
      {vehicles.length === 0 ? (
        <EmptyVehicles />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons color="#60789E" name="search-outline" size={26} />
              <TextInput
                onChangeText={setQuery}
                placeholder="Rechercher un véhicule..."
                placeholderTextColor="#91A2BE"
                style={styles.searchInput}
                value={query}
              />
              {query ? (
                <Pressable
                  accessibilityLabel="Effacer la recherche"
                  hitSlop={8}
                  onPress={() => setQuery('')}
                >
                  <Ionicons color="#60789E" name="close-circle" size={21} />
                </Pressable>
              ) : null}
            </View>
            <Pressable
              accessibilityLabel="Afficher les filtres"
              accessibilityRole="button"
              accessibilityState={{ expanded: filtersVisible }}
              onPress={() => setFiltersVisible((visible) => !visible)}
              style={({ pressed }) => [
                styles.filterButton,
                filtersVisible && styles.filterButtonActive,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                color={filtersVisible ? colors.white : colors.text}
                name="options-outline"
                size={26}
              />
            </Pressable>
          </View>

          <View style={styles.summaryCard}>
            <View style={styles.summaryIcon}>
              <Ionicons color={colors.primary} name="car-sport" size={30} />
            </View>
            <View style={styles.summaryCopy}>
              <Text style={styles.summaryLabel}>Total véhicules</Text>
              <Text style={styles.summaryValue}>{vehicles.length}</Text>
            </View>
            <Pressable
              accessibilityLabel="Ajouter un véhicule"
              accessibilityRole="button"
              onPress={() => navigation.navigate('ChooseVehicleType')}
              style={({ pressed }) => [styles.addLink, pressed && styles.pressed]}
            >
              <View style={styles.addLinkIcon}>
                <Ionicons color={colors.white} name="add" size={20} />
              </View>
            </Pressable>
          </View>

          {filtersVisible ? (
            <View style={styles.filters}>
              <FilterChip
                active={filter === 'all'}
                label={`Tous (${vehicles.length})`}
                onPress={() => setFilter('all')}
              />
              <FilterChip
                active={filter === 'active'}
                label={`Actifs (${vehicles.length})`}
                onPress={() => setFilter('active')}
              />
              <FilterChip
                active={filter === 'inactive'}
                label="Inactifs (0)"
                onPress={() => setFilter('inactive')}
              />
            </View>
          ) : null}

          {filteredVehicles.length ? (
            filteredVehicles.map((vehicle) => (
              <VehicleCard
                key={vehicle.id}
                onOpenActions={() => {
                  setDeleteConfirmationVisible(false);
                  setActionVehicle(vehicle);
                }}
                vehicle={vehicle}
              />
            ))
          ) : (
            <View style={styles.noResult}>
              <Ionicons color="#91A2BE" name="search-outline" size={36} />
              <Text style={styles.noResultTitle}>Aucun véhicule trouvé</Text>
              <Text style={styles.noResultText}>
                Modifiez votre recherche ou choisissez un autre filtre.
              </Text>
            </View>
          )}

          <View style={styles.listFooter}>
            <View style={styles.footerLine} />
            <Text style={styles.footerText}>
              {vehicles.length} véhicule{vehicles.length > 1 ? 's' : ''}
            </Text>
            <View style={styles.footerLine} />
          </View>
        </ScrollView>
      )}
      <VehicleActionsModal
        confirmDelete={deleteConfirmationVisible}
        onBack={() => setDeleteConfirmationVisible(false)}
        onClose={() => {
          setActionVehicle(null);
          setDeleteConfirmationVisible(false);
        }}
        onDelete={() => {
          if (actionVehicle) {
            deleteVehicle(actionVehicle.id);
          }
          setActionVehicle(null);
          setDeleteConfirmationVisible(false);
        }}
        onEdit={() => {
          if (actionVehicle) {
            navigation.navigate('EditVehicle', { vehicleId: actionVehicle.id });
          }
          setActionVehicle(null);
        }}
        onRequestDelete={() => setDeleteConfirmationVisible(true)}
        vehicle={actionVehicle}
      />
    </SafeAreaView>
  );
}

function VehicleHeader() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { unreadCount } = useNotifications();

  return (
    <View style={styles.header}>
      <HeaderButton
        accessibilityLabel="Retour"
        icon="chevron-back-outline"
        onPress={() => navigation.goBack()}
      />
      <Text style={styles.headerTitle}>Mes véhicules</Text>
      <View>
        <HeaderButton
          accessibilityLabel="Ouvrir les notifications"
          icon="notifications-outline"
          onPress={() => navigation.navigate('NotificationsList')}
        />
        {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
      </View>
    </View>
  );
}

function EmptyVehicles() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <ScrollView
      contentContainerStyle={styles.emptyContent}
      showsVerticalScrollIndicator={false}
    >
      <Image
        accessibilityLabel="Voiture devant une fiche de véhicule vide"
        resizeMode="contain"
        source={emptyHero}
        style={styles.emptyHero}
      />
      <View style={styles.emptyCopy}>
        <Text style={styles.emptyTitle}>Aucun véhicule</Text>
        <Text style={styles.emptyText}>
          Vous n'avez pas encore ajouté de véhicule. Ajoutez votre premier véhicule pour
          commencer à gérer vos documents, entretiens et dépenses.
        </Text>
      </View>
      <AppButton
        leftIcon={<Ionicons color={colors.white} name="add" size={23} />}
        onPress={() => navigation.navigate('ChooseVehicleType')}
        size="large"
        title="Ajouter mon premier véhicule"
      />
      <AppButton
        leftIcon={<Ionicons color={colors.primary} name="car-sport-outline" size={22} />}
        onPress={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
        size="large"
        title="Découvrir l'application"
        variant="outline"
      />
      <View style={styles.tipCard}>
        <View style={styles.tipIcon}>
          <Ionicons color={colors.primary} name="bulb-outline" size={31} />
        </View>
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>Pourquoi ajouter un véhicule ?</Text>
          <Text style={styles.tipText}>
            Gérez facilement vos documents, recevez des rappels d'entretien et suivez vos
            dépenses.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function VehicleCard({
  onOpenActions,
  vehicle,
}: {
  onOpenActions: () => void;
  vehicle: Vehicle;
}) {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => navigation.navigate('VehicleDetails', { vehicleId: vehicle.id })}
      style={({ pressed }) => [styles.vehicleCard, pressed && styles.pressed]}
    >
      <View style={styles.vehicleMain}>
        <View style={styles.vehicleVisual}>
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>Actif</Text>
          </View>
          {vehicle.imageUri ? (
            <Image
              accessibilityLabel={`Photo de ${vehicle.brand} ${vehicle.model}`}
              resizeMode="cover"
              source={{ uri: vehicle.imageUri }}
              style={styles.vehiclePhoto}
            />
          ) : (
            <Image
              accessibilityLabel={`Illustration de ${vehicle.type}`}
              resizeMode="contain"
              source={vehicleImages[vehicle.type]}
              style={styles.vehiclePhoto}
            />
          )}
        </View>

        <View style={styles.vehicleInfo}>
          <View style={styles.vehicleTitleRow}>
            <Text numberOfLines={1} style={styles.vehicleTitle}>
              {vehicle.brand} {vehicle.model}
            </Text>
            <Pressable
              accessibilityLabel={`Gérer ${vehicle.brand} ${vehicle.model}`}
              accessibilityRole="button"
              hitSlop={10}
              onPress={(event) => {
                event.stopPropagation();
                onOpenActions();
              }}
              style={({ pressed }) => [
                styles.vehicleActionsButton,
                pressed && styles.pressed,
              ]}
            >
              <Ionicons color="#60789E" name="ellipsis-vertical" size={23} />
            </Pressable>
          </View>
          <Text style={styles.registration}>{vehicle.registration}</Text>
          <View style={styles.vehicleMeta}>
            <Ionicons color="#60789E" name="calendar-outline" size={20} />
            <Text style={styles.vehicleMetaText}>{vehicle.year || 'Non renseignée'}</Text>
          </View>
          <View style={styles.vehicleMeta}>
            <Ionicons color="#60789E" name="flash-outline" size={20} />
            <Text style={styles.vehicleMetaText}>{vehicle.energy || 'Non renseignée'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.metrics}>
        <Metric accent="danger" icon="document-text" label="Docs expirés" value="0" />
        <Metric accent="warning" icon="time" label="Bientôt expirés" value="0" />
        <Metric accent="success" icon="construct" label="Entretiens" value="0" />
        <Metric accent="primary" icon="wallet" label="Dépenses" value="0 DH" />
      </View>
    </Pressable>
  );
}

function VehicleActionsModal({
  confirmDelete,
  onBack,
  onClose,
  onDelete,
  onEdit,
  onRequestDelete,
  vehicle,
}: {
  confirmDelete: boolean;
  onBack: () => void;
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
  onRequestDelete: () => void;
  vehicle: Vehicle | null;
}) {
  return (
    <Modal
      animationType="fade"
      onRequestClose={onClose}
      transparent
      visible={vehicle !== null}
    >
      <Pressable
        onPress={onClose}
        style={[
          styles.actionsBackdrop,
          confirmDelete && styles.confirmationBackdrop,
        ]}
      >
        <Pressable
          onPress={() => undefined}
          style={[styles.actionsCard, confirmDelete && styles.confirmationCard]}
        >
          {!confirmDelete ? <View style={styles.actionsHandle} /> : null}
          {confirmDelete ? (
            <>
              <View style={styles.deleteWarningIcon}>
                <Ionicons color={colors.danger} name="trash-outline" size={27} />
              </View>
              <Text style={styles.actionsTitle}>Supprimer le véhicule</Text>
              <Text style={styles.actionsDescription}>
                Êtes-vous sûr de vouloir supprimer{'\n'}
                <Text style={styles.confirmationVehicleName}>
                  {vehicle?.brand} {vehicle?.model}
                </Text>
                {' ?\n'}Cette action est irréversible.
              </Text>
              <View style={styles.confirmationActions}>
                <Pressable
                  accessibilityRole="button"
                  onPress={onBack}
                  style={({ pressed }) => [
                    styles.cancelActionButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={styles.cancelActionText}>Annuler</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onDelete}
                  style={({ pressed }) => [
                    styles.confirmDeleteButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons color={colors.white} name="trash-outline" size={20} />
                  <Text style={styles.confirmDeleteText}>Supprimer</Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.actionsTitle}>Que souhaitez-vous faire ?</Text>
              <Text style={styles.actionsDescription}>
                {vehicle ? `${vehicle.brand} ${vehicle.model}` : ''}
              </Text>
              <ActionOption
                icon="create-outline"
                label="Modifier le véhicule"
                onPress={onEdit}
              />
              <ActionOption
                danger
                icon="trash-outline"
                label="Supprimer le véhicule"
                onPress={onRequestDelete}
              />
            </>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function ActionOption({
  danger = false,
  icon,
  label,
  onPress,
}: {
  danger?: boolean;
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionOption,
        danger && styles.deleteActionOption,
        pressed && styles.pressed,
      ]}
    >
      <View style={danger ? styles.deleteActionIcon : styles.editActionIcon}>
        <Ionicons
          color={danger ? colors.danger : colors.primary}
          name={icon}
          size={23}
        />
      </View>
      <Text style={danger ? styles.deleteActionText : styles.actionOptionText}>
        {label}
      </Text>
      <Ionicons
        color={danger ? colors.danger : '#60789E'}
        name="chevron-forward"
        size={21}
      />
    </Pressable>
  );
}

type MetricProps = {
  accent: 'danger' | 'warning' | 'success' | 'primary';
  icon: IoniconName;
  label: string;
  value: string;
};

function Metric({ accent, icon, label, value }: MetricProps) {
  const accentColor = {
    danger: colors.danger,
    primary: colors.primary,
    success: colors.success,
    warning: colors.warning,
  }[accent];

  return (
    <View style={styles.metric}>
      <View style={styles.metricLabelRow}>
        <Ionicons color={accentColor} name={icon} size={18} />
        <Text numberOfLines={1} style={styles.metricLabel}>
          {label}
        </Text>
      </View>
      <Text style={[styles.metricValue, { color: accentColor }]}>{value}</Text>
    </View>
  );
}

function FilterChip({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.filterChip,
        active && styles.filterChipActive,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function HeaderButton({
  accessibilityLabel,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  icon: IoniconName;
  onPress: () => void;
}) {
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
  headerTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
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
  emptyContent: {
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
  },
  emptyHero: {
    height: 310,
    marginBottom: -spacing.md,
    width: '100%',
  },
  emptyCopy: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    color: '#7187A8',
    fontSize: typography.sizes.body,
    lineHeight: 23,
    maxWidth: 520,
    textAlign: 'center',
  },
  tipCard: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
    padding: spacing.mdLg,
    ...shadows.soft,
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 60,
    justifyContent: 'center',
    width: 60,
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
  listContent: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E4EBF5',
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E4EBF5',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 56,
    justifyContent: 'center',
    width: 56,
    ...shadows.soft,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  summaryCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  summaryIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  summaryCopy: {
    gap: spacing.xs,
  },
  summaryLabel: {
    color: '#7187A8',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  summaryValue: {
    color: colors.text,
    fontSize: 26,
    fontWeight: typography.weights.bold,
  },
  addLink: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 'auto',
  },
  addLinkIcon: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.round,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.xs,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
    ...shadows.soft,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    color: '#60789E',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  filterChipTextActive: {
    color: colors.white,
  },
  vehicleCard: {
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    overflow: 'hidden',
    ...shadows.soft,
  },
  vehicleMain: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  vehicleVisual: {
    alignItems: 'center',
    backgroundColor: '#EDF3FC',
    borderRadius: radii.md,
    height: 136,
    justifyContent: 'center',
    position: 'relative',
    width: 146,
  },
  activeBadge: {
    backgroundColor: '#DDF8E9',
    borderRadius: radii.xs,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    position: 'absolute',
    top: spacing.sm,
    zIndex: 1,
  },
  activeBadgeText: {
    color: colors.success,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
  vehiclePhoto: {
    height: '100%',
    width: '100%',
  },
  vehicleInfo: {
    flex: 1,
    gap: spacing.sm,
  },
  vehicleTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  vehicleTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  vehicleActionsButton: {
    alignItems: 'center',
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  registration: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.xs,
    color: '#60789E',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  vehicleMeta: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  vehicleMetaText: {
    color: '#60789E',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  metrics: {
    borderTopColor: '#E8EFF8',
    borderTopWidth: 1,
    flexDirection: 'row',
  },
  metric: {
    borderRightColor: '#E8EFF8',
    borderRightWidth: 1,
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.mdSm,
  },
  metricLabelRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  metricLabel: {
    color: '#7187A8',
    flex: 1,
    fontSize: 10,
  },
  metricValue: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  noResult: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  noResultTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  noResultText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  listFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    paddingVertical: spacing.sm,
  },
  footerLine: {
    backgroundColor: '#AAB8CD',
    height: 1,
    width: 42,
  },
  footerText: {
    color: '#506A91',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  actionsBackdrop: {
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionsCard: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    gap: spacing.mdSm,
    maxWidth: 760,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
    paddingTop: spacing.mdSm,
    width: '100%',
  },
  confirmationBackdrop: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.mdLg,
  },
  confirmationCard: {
    borderRadius: radii.lg,
    maxWidth: 560,
    padding: spacing.lg,
  },
  actionsHandle: {
    alignSelf: 'center',
    backgroundColor: '#D7E0EC',
    borderRadius: radii.round,
    height: 5,
    marginBottom: spacing.sm,
    width: 52,
  },
  actionsTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  actionsDescription: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  confirmationVehicleName: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  actionOption: {
    alignItems: 'center',
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 68,
    padding: spacing.mdSm,
  },
  deleteActionOption: {
    borderColor: '#F5D5D7',
  },
  editActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  deleteActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  actionOptionText: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  deleteActionText: {
    color: colors.danger,
    flex: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  deleteWarningIcon: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 62,
    justifyContent: 'center',
    width: 62,
  },
  confirmDeleteButton: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderRadius: radii.md,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
  },
  confirmDeleteText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  cancelActionButton: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
  },
  cancelActionText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.72,
  },
});
