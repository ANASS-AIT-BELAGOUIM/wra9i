import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useVehicle, type Vehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type SearchFilter = 'all' | 'vehicles' | 'documents' | 'maintenance' | 'expenses';

export function SearchScreen({ navigation }: Props) {
  const { vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([
    vehicles[0] ? `${vehicles[0].brand} ${vehicles[0].model}` : 'Véhicules',
    'Assurance',
    'Vidange',
    'Carte grise',
  ]);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [filter, setFilter] = useState<SearchFilter>('all');

  const results = useMemo(() => {
    if (filter !== 'all' && filter !== 'vehicles') return [];

    const normalizedQuery = query.trim().toLocaleLowerCase('fr');
    if (!normalizedQuery) return vehicles;

    return vehicles.filter((vehicle) =>
      [
        vehicle.brand,
        vehicle.model,
        vehicle.registration,
        vehicle.type,
        vehicle.energy,
        vehicle.year,
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('fr')
        .includes(normalizedQuery),
    );
  }, [filter, query, vehicles]);

  const selectRecentSearch = (value: string) => {
    setQuery(value);
    setRecentSearches((current) => [
      value,
      ...current.filter((item) => item !== value),
    ]);
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="arrow-back"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Rechercher</Text>
        <HeaderButton
          accessibilityLabel="Afficher les filtres"
          active={filtersVisible}
          icon="filter-outline"
          onPress={() => setFiltersVisible((visible) => !visible)}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.searchBox}>
            <Ionicons color="#496795" name="search-outline" size={29} />
            <TextInput
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setQuery}
              placeholder="Rechercher un véhicule, document..."
              placeholderTextColor="#8396B7"
              returnKeyType="search"
              style={styles.searchInput}
              value={query}
            />
            {query ? (
              <Pressable
                accessibilityLabel="Effacer la recherche"
                hitSlop={8}
                onPress={() => setQuery('')}
              >
                <Ionicons color="#8396B7" name="close-circle" size={22} />
              </Pressable>
            ) : null}
          </View>

          {filtersVisible ? (
            <ScrollView
              contentContainerStyle={styles.filterRow}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              <FilterChip
                active={filter === 'all'}
                label="Tous"
                onPress={() => setFilter('all')}
              />
              <FilterChip
                active={filter === 'vehicles'}
                label="Véhicules"
                onPress={() => setFilter('vehicles')}
              />
              <FilterChip
                active={filter === 'documents'}
                label="Documents"
                onPress={() => setFilter('documents')}
              />
              <FilterChip
                active={filter === 'maintenance'}
                label="Entretiens"
                onPress={() => setFilter('maintenance')}
              />
              <FilterChip
                active={filter === 'expenses'}
                label="Dépenses"
                onPress={() => setFilter('expenses')}
              />
            </ScrollView>
          ) : null}

          <View style={styles.titleRow}>
            <Text style={styles.sectionTitle}>Recherches récentes</Text>
            {recentSearches.length ? (
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => setRecentSearches([])}
              >
                <Text style={styles.clearText}>Tout effacer</Text>
              </Pressable>
            ) : null}
          </View>
          {recentSearches.length ? (
            <ScrollView
              contentContainerStyle={styles.recentRow}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {recentSearches.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => selectRecentSearch(item)}
                  style={({ pressed }) => [
                    styles.recentChip,
                    pressed && styles.pressed,
                  ]}
                >
                  <Ionicons color="#7890B5" name="time-outline" size={18} />
                  <Text style={styles.recentText}>{item}</Text>
                </Pressable>
              ))}
            </ScrollView>
          ) : (
            <Text style={styles.emptyRecent}>Aucune recherche récente.</Text>
          )}

          <Text style={styles.sectionTitle}>Résultats de recherche</Text>
          {results.length ? (
            <View style={styles.resultsCard}>
              {results.map((vehicle, index) => (
                <View key={vehicle.id}>
                  <VehicleResult
                    onPress={() =>
                      navigation.navigate('VehicleDetails', {
                        vehicleId: vehicle.id,
                      })
                    }
                    vehicle={vehicle}
                  />
                  {index < results.length - 1 ? <View style={styles.divider} /> : null}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.noResults}>
              <Ionicons color="#91A2BE" name="search-outline" size={38} />
              <Text style={styles.noResultsTitle}>Aucun résultat trouvé</Text>
              <Text style={styles.noResultsText}>
                Essayez avec le nom, le modèle ou l’immatriculation.
              </Text>
            </View>
          )}

          <Text style={styles.sectionTitle}>Rechercher par catégorie</Text>
          <View style={styles.categoryGrid}>
            <CategoryCard
              color={colors.primary}
              count={`${vehicles.length} véhicule${vehicles.length > 1 ? 's' : ''}`}
              icon="car-sport"
              label="Véhicules"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Vehicles' })
              }
              softColor={colors.primarySoft}
            />
            <CategoryCard
              color={colors.danger}
              count="0 document"
              icon="document-text"
              label="Documents"
              onPress={() =>
                navigation.navigate('MainTabs', { screen: 'Documents' })
              }
              softColor={colors.dangerSoft}
            />
            <CategoryCard
              color={colors.success}
              count="0 entretien"
              icon="construct"
              label="Entretiens"
              onPress={() => navigation.navigate('MaintenanceList')}
              softColor={colors.successSoft}
            />
            <CategoryCard
              color="#F28C00"
              count="0,00 DH"
              icon="wallet"
              label="Dépenses"
              onPress={() => navigation.navigate('ExpensesList')}
              softColor={colors.warningSoft}
            />
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons color={colors.primary} name="search-outline" size={31} />
            </View>
            <View style={styles.tipCopy}>
              <Text style={styles.tipTitle}>Astuce</Text>
              <Text style={styles.tipText}>
                Utilisez le nom, le type ou le numéro d’immatriculation.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <SearchTabBar
        onAdd={() => navigation.navigate('ChooseVehicleType')}
        onDashboard={() =>
          navigation.navigate('MainTabs', { screen: 'Dashboard' })
        }
        onDocuments={() =>
          navigation.navigate('MainTabs', { screen: 'Documents' })
        }
        onProfile={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
        onVehicles={() =>
          navigation.navigate('MainTabs', { screen: 'Vehicles' })
        }
      />
    </SafeAreaView>
  );
}

function HeaderButton({
  accessibilityLabel,
  active = false,
  icon,
  onPress,
}: {
  accessibilityLabel: string;
  active?: boolean;
  icon: IoniconName;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.headerButton,
        active && styles.headerButtonActive,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons color={active ? colors.white : colors.text} name={icon} size={27} />
    </Pressable>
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
      onPress={onPress}
      style={[styles.filterChip, active && styles.filterChipActive]}
    >
      <Text style={[styles.filterText, active && styles.filterTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

function CategoryCard({
  color,
  count,
  icon,
  label,
  onPress,
  softColor,
}: {
  color: string;
  count: string;
  icon: IoniconName;
  label: string;
  onPress: () => void;
  softColor: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.categoryCard, pressed && styles.pressed]}
    >
      <View style={[styles.categoryIcon, { backgroundColor: softColor }]}>
        <Ionicons color={color} name={icon} size={27} />
      </View>
      <View style={styles.categoryCopy}>
        <Text style={styles.categoryLabel}>{label}</Text>
        <Text style={styles.categoryCount}>{count}</Text>
      </View>
      <Ionicons color={colors.text} name="chevron-forward" size={20} />
    </Pressable>
  );
}

function VehicleResult({
  onPress,
  vehicle,
}: {
  onPress: () => void;
  vehicle: Vehicle;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.resultRow, pressed && styles.pressed]}
    >
      <View style={styles.resultIcon}>
        <Ionicons color={colors.primary} name="car-sport" size={26} />
      </View>
      <View style={styles.resultCopy}>
        <Text numberOfLines={1} style={styles.resultTitle}>
          {vehicle.brand} {vehicle.model}
        </Text>
        <Text numberOfLines={1} style={styles.resultSubtitle}>
          {vehicle.registration} • {vehicle.type}
        </Text>
      </View>
      <View style={styles.resultBadge}>
        <Text style={styles.resultBadgeText}>Véhicule</Text>
      </View>
      <Ionicons color="#496795" name="chevron-forward" size={21} />
    </Pressable>
  );
}

function SearchTabBar({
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
      <TabItem icon="car-sport-outline" label="Véhicules" onPress={onVehicles} />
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
      <TabItem icon="person-outline" label="Profil" onPress={onProfile} />
    </View>
  );
}

function TabItem({
  icon,
  label,
  onPress,
}: {
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.tabItem}>
      <Ionicons color="#8799B7" name={icon} size={23} />
      <Text style={styles.tabLabel}>{label}</Text>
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
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  content: {
    alignSelf: 'center',
    gap: spacing.lg,
    maxWidth: 760,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 66,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
  },
  filterRow: {
    gap: spacing.sm,
  },
  filterChip: {
    borderColor: '#DDE6F4',
    borderRadius: radii.round,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  filterTextActive: {
    color: colors.white,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  clearText: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  recentRow: {
    gap: spacing.sm,
  },
  recentChip: {
    alignItems: 'center',
    borderColor: '#DDE6F4',
    borderRadius: radii.round,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...shadows.soft,
  },
  recentText: {
    color: '#6F86AA',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  emptyRecent: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.mdSm,
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 94,
    padding: spacing.mdSm,
    width: '48%',
    ...shadows.soft,
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  categoryCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  categoryLabel: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  categoryCount: {
    color: '#7890B5',
    fontSize: typography.sizes.small,
  },
  resultsCard: {
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  resultRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 84,
  },
  resultIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  resultCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  resultTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  resultSubtitle: {
    color: '#7890B5',
    fontSize: typography.sizes.small,
  },
  resultBadge: {
    backgroundColor: colors.primarySoft,
    borderRadius: radii.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  resultBadgeText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  divider: {
    backgroundColor: '#E8EEF8',
    height: 1,
  },
  noResults: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  noResultsTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  noResultsText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    textAlign: 'center',
  },
  tipCard: {
    alignItems: 'center',
    backgroundColor: '#F2F6FF',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  tipIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  tipCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  tipTitle: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  tipText: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  tabBar: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: '#EEF2F7',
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
    color: '#8799B7',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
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
