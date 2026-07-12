import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useEffect, useState, useMemo } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, Badge, AppButton, StatCard } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate, getDocumentStatus } from '@/utils/date';

const RECENT_SEARCHES_KEY = '@wra9i_recent_searches';

type SearchResultItem = {
  id: string;
  type: 'vehicle' | 'document' | 'maintenance' | 'expense';
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBgColor: string;
  badgeLabel: string;
  badgeVariant: 'info' | 'danger' | 'success' | 'warning';
  createdAt: string;
  date: string;
  status: 'upToDate' | 'expiringSoon' | 'expired' | 'none';
};

export function GlobalSearchScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const { vehicles, documents, maintenance, expenses } = useAppData();

  // Filter State
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'vehicle' | 'document' | 'maintenance' | 'expense'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'upToDate' | 'expiringSoon' | 'expired'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'title' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const [tempFilterType, setTempFilterType] = useState(filterType);
  const [tempFilterStatus, setTempFilterStatus] = useState(filterStatus);
  const [tempSortBy, setTempSortBy] = useState(sortBy);
  const [tempSortOrder, setTempSortOrder] = useState(sortOrder);

  useEffect(() => {
    void loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored) as string[]);
      }
    } catch (e) {
      console.error('Failed to load recent searches', e);
    }
  };

  const saveSearch = async (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    try {
      const newSearches = [
        trimmed,
        ...recentSearches.filter((s) => s !== trimmed),
      ].slice(0, 10);
      setRecentSearches(newSearches);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(newSearches));
    } catch (e) {
      console.error('Failed to save recent search', e);
    }
  };

  const clearRecentSearches = async () => {
    try {
      await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
      setRecentSearches([]);
    } catch (e) {
      console.error('Failed to clear recent searches', e);
    }
  };

  // Convert all items to a common searchable format
  const allItems: SearchResultItem[] = useMemo(() => {
    const items: SearchResultItem[] = [];

    vehicles.forEach((v) => {
      items.push({
        id: v.id,
        type: 'vehicle',
        title: `${v.brand} ${v.model}`,
        subtitle: v.licensePlate,
        icon: 'car',
        iconColor: colors.primary,
        iconBgColor: colors.primarySoft,
        badgeLabel: 'Véhicule',
        badgeVariant: 'info',
        createdAt: v.createdAt,
        date: v.createdAt,
        status: 'none',
      });
    });

    documents.forEach((d) => {
      const v = vehicles.find((v) => v.id === d.vehicleId);
      const vehicleName = v ? `${v.brand} ${v.model}` : 'Véhicule inconnu';
      items.push({
        id: d.id,
        type: 'document',
        title: d.type,
        subtitle: `${vehicleName} • Expire le ${formatDate(d.expirationDate)}`,
        icon: 'document-text',
        iconColor: colors.danger,
        iconBgColor: `${colors.danger}20`,
        badgeLabel: 'Document',
        badgeVariant: 'danger',
        createdAt: d.createdAt,
        date: d.expirationDate,
        status: getDocumentStatus(d.expirationDate) as any,
      });
    });

    maintenance.forEach((m) => {
      const v = vehicles.find((v) => v.id === m.vehicleId);
      const vehicleName = v ? `${v.brand} ${v.model}` : 'Véhicule inconnu';
      items.push({
        id: m.id,
        type: 'maintenance',
        title: m.type,
        subtitle: `${vehicleName} • Prévu le ${formatDate(m.date)}`,
        icon: 'construct',
        iconColor: colors.success,
        iconBgColor: `${colors.success}20`,
        badgeLabel: 'Entretien',
        badgeVariant: 'success',
        createdAt: m.createdAt,
        date: m.date,
        status: 'none',
      });
    });

    expenses.forEach((e) => {
      const v = vehicles.find((v) => v.id === e.vehicleId);
      const vehicleName = v ? `${v.brand} ${v.model}` : 'Véhicule inconnu';
      items.push({
        id: e.id,
        type: 'expense',
        title: e.title || e.category,
        subtitle: `${vehicleName} • ${e.amount.toLocaleString('fr-FR')} DH • ${formatDate(e.date)}`,
        icon: 'wallet',
        iconColor: colors.warning,
        iconBgColor: `${colors.warning}20`,
        badgeLabel: 'Dépense',
        badgeVariant: 'warning',
        createdAt: e.createdAt,
        date: e.date,
        status: 'none',
      });
    });

    return items;
  }, [vehicles, documents, maintenance, expenses]);

  const recentAddedItems = useMemo(() => {
    return [...allItems]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }, [allItems]);

  const isFilterActive = filterType !== 'all' || filterStatus !== 'all' || sortBy !== 'createdAt' || sortOrder !== 'desc';

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim() && !isFilterActive) return [];

    let result = allItems;
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.subtitle.toLowerCase().includes(query)
      );
    }

    if (filterType !== 'all') {
      result = result.filter(item => item.type === filterType);
    }

    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus);
    }

    // Sort
    result = [...result].sort((a, b) => {
      let valA: string = a.createdAt;
      let valB: string = b.createdAt;
      
      if (sortBy === 'title') {
        valA = a.title.toLowerCase();
        valB = b.title.toLowerCase();
      } else if (sortBy === 'date') {
        valA = a.date || a.createdAt;
        valB = b.date || b.createdAt;
      }
      
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [searchQuery, allItems, filterType, filterStatus, sortBy, sortOrder, isFilterActive]);

  const handleResultPress = (item: SearchResultItem) => {
    void saveSearch(searchQuery || item.title);
    switch (item.type) {
      case 'vehicle':
        navigation.navigate('VehicleDetails', { vehicleId: item.id });
        break;
      case 'document':
        navigation.navigate('ViewDocument', { documentId: item.id });
        break;
      case 'maintenance':
        navigation.navigate('MaintenanceDetails', { maintenanceId: item.id });
        break;
      case 'expense':
        navigation.navigate('ExpenseDetails', { expenseId: item.id });
        break;
    }
  };

  const handleCategoryPress = (category: string) => {
    if (category === 'Vehicles') navigation.navigate('MainTabs', { screen: 'Vehicles' });
    if (category === 'Documents') navigation.navigate('MainTabs', { screen: 'Documents' });
    if (category === 'Maintenance') navigation.navigate('MaintenanceList');
    if (category === 'Expenses') navigation.navigate('ExpensesList');
  };

  const openFilterModal = () => {
    Keyboard.dismiss();
    setTempFilterType(filterType);
    setTempFilterStatus(filterStatus);
    setTempSortBy(sortBy);
    setTempSortOrder(sortOrder);
    setFilterModalVisible(true);
  };

  const applyFilters = () => {
    setFilterType(tempFilterType);
    setFilterStatus(tempFilterStatus);
    setSortBy(tempSortBy);
    setSortOrder(tempSortOrder);
    setFilterModalVisible(false);
  };

  const resetFilters = () => {
    setTempFilterType('all');
    setTempFilterStatus('all');
    setTempSortBy('createdAt');
    setTempSortOrder('desc');
  };

  const hasVehicles = vehicles.length > 0;
  const expiredDocuments = documents.filter(
    (document) => getDocumentStatus(document.expirationDate) === 'expired',
  ).length;
  const expiringSoonDocs = documents.filter(
    (document) => getDocumentStatus(document.expirationDate) === 'expiringSoon',
  ).length;

  const renderResultItem = (item: SearchResultItem, index: number, array: SearchResultItem[]) => (
    <Pressable
      key={item.id}
      onPress={() => handleResultPress(item)}
      style={({ pressed }) => [
        styles.resultCard,
        pressed && styles.resultCardPressed,
        index === array.length - 1 && { borderBottomWidth: 0 },
      ]}
    >
      <View style={styles.resultRow}>
        <View style={[styles.resultIconWrapper, { backgroundColor: item.iconBgColor }]}>
          <Ionicons name={item.icon} size={24} color={item.iconColor} />
        </View>
        <View style={styles.resultInfo}>
          <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.resultSubtitle} numberOfLines={1}>{item.subtitle}</Text>
        </View>
        <Badge label={item.badgeLabel} variant={item.badgeVariant} />
        <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} style={styles.chevron} />
      </View>
    </Pressable>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyStateContainer}>
      <Ionicons name="search" size={64} color={colors.borderStrong} />
      <Text style={styles.emptyStateTitle}>Aucun résultat trouvé</Text>
      <Text style={styles.emptyStateText}>
        Nous n'avons trouvé aucun élément correspondant à vos critères.
      </Text>
      <Pressable style={styles.clearSearchBtn} onPress={() => {
        setSearchQuery('');
        setFilterType('all');
        setFilterStatus('all');
        setSortBy('createdAt');
        setSortOrder('desc');
      }}>
        <Text style={styles.clearSearchBtnText}>Effacer la recherche</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.headerIconBtn}
          accessibilityLabel="Retour"
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Rechercher</Text>
        <Pressable
          onPress={openFilterModal}
          style={styles.headerIconBtn}
          accessibilityLabel="Filtre"
        >
          <Ionicons name="filter-outline" size={24} color={isFilterActive ? colors.primary : colors.text} />
          {isFilterActive && <View style={styles.activeFilterDot} />}
        </Pressable>
      </View>

      {/* Search Input */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { outlineStyle: 'none' } as any]}
            placeholder="Rechercher un véhicule, document..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            returnKeyType="search"
            onSubmitEditing={() => void saveSearch(searchQuery)}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} style={styles.clearInputIcon}>
              <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={styles.scrollContentContainer}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => Keyboard.dismiss()}
      >
        {searchQuery.length > 0 || isFilterActive ? (
          /* Active Search Results */
          filteredItems.length > 0 ? (
            <View style={[styles.section, { paddingHorizontal: spacing.mdLg }]}>
              <View style={styles.resultsContainer}>
                {filteredItems.map((item, index, array) => renderResultItem(item, index, array))}
              </View>
            </View>
          ) : (
            renderEmptyState()
          )
        ) : (
          /* Default State (Empty Query) */
          <>
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Recherches récentes</Text>
                  <Pressable onPress={() => void clearRecentSearches()}>
                    <Text style={styles.actionText}>Tout effacer</Text>
                  </Pressable>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.recentSearchesScroll}
                  contentContainerStyle={styles.recentSearchesContent}
                >
                  {recentSearches.map((search, idx) => (
                    <Pressable
                      key={idx}
                      style={styles.recentSearchChip}
                      onPress={() => setSearchQuery(search)}
                    >
                      <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                      <Text style={styles.recentSearchText}>{search}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Categories */}
            <View style={[styles.section, { paddingHorizontal: spacing.mdLg }]}>
              <Text style={styles.sectionTitle}>Rechercher par catégorie</Text>
              <View style={styles.statsGrid}>
                <StatCard
                  actionLabel={hasVehicles ? 'Voir mes véhicules' : 'Ajouter un véhicule'}
                  icon={<Ionicons color={colors.primary} name="car-outline" size={22} />}
                  label="Véhicules"
                  onPress={() =>
                    hasVehicles
                      ? navigation.navigate('MainTabs', { screen: 'Vehicles' })
                      : navigation.navigate('ChooseVehicleType')
                  }
                  style={styles.statCard}
                  value={vehicles.length}
                />
                <StatCard
                  accent="danger"
                  actionLabel="Voir les documents"
                  icon={
                    <Ionicons
                      color={colors.danger}
                      name="document-text-outline"
                      size={22}
                    />
                  }
                  label="Documents"
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
                  style={styles.statCard}
                  value={expiredDocuments}
                />

              </View>
            </View>

            {/* Recent Results */}
            {recentAddedItems.length > 0 && (
              <View style={[styles.section, { paddingHorizontal: spacing.mdLg }]}>
                <Text style={styles.sectionTitle}>Résultats récents</Text>
                <View style={styles.resultsContainer}>
                  {recentAddedItems.map((item, index, array) => renderResultItem(item, index, array))}
                </View>
              </View>
            )}

            {/* Tip Card */}
            <View style={[styles.section, { paddingHorizontal: spacing.mdLg }]}>
              <AppCard padding="large" style={styles.tipCardWrapper}>
                <View style={styles.tipCardContent}>
                  <View style={styles.tipIcon}>
                    <Ionicons name="search" size={32} color={colors.primary} />
                  </View>
                  <View style={styles.tipCopy}>
                    <Text style={styles.tipTitle}>Astuce</Text>
                    <Text style={styles.tipDescription}>
                      Utilisez des mots-clés comme le nom du document, le type, ou le numéro d'immatriculation.
                    </Text>
                  </View>
                </View>
              </AppCard>
            </View>
          </>
        )}
      </ScrollView>

      {/* Filter Modal */}
      <Modal visible={filterModalVisible} animationType="slide" transparent>
        <TouchableWithoutFeedback onPress={() => setFilterModalVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filtres et Tri</Text>
            <Pressable onPress={() => setFilterModalVisible(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>
          
          <ScrollView style={styles.modalScroll}>
            {/* Type Filter */}
            <Text style={styles.filterSectionTitle}>Type</Text>
            <View style={styles.filterChipsRow}>
              {(['all', 'vehicle', 'document', 'maintenance', 'expense'] as const).map(type => (
                <Pressable
                  key={type}
                  style={[styles.filterChip, tempFilterType === type && styles.filterChipActive]}
                  onPress={() => setTempFilterType(type)}
                >
                  <Text style={[styles.filterChipText, tempFilterType === type && styles.filterChipTextActive]}>
                    {type === 'all' ? 'Tous' : type === 'vehicle' ? 'Véhicules' : type === 'document' ? 'Documents' : type === 'maintenance' ? 'Entretiens' : 'Dépenses'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Status Filter */}
            <Text style={styles.filterSectionTitle}>Statut (Documents)</Text>
            <View style={styles.filterChipsRow}>
              {(['all', 'upToDate', 'expiringSoon', 'expired'] as const).map(status => (
                <Pressable
                  key={status}
                  style={[styles.filterChip, tempFilterStatus === status && styles.filterChipActive]}
                  onPress={() => setTempFilterStatus(status)}
                >
                  <Text style={[styles.filterChipText, tempFilterStatus === status && styles.filterChipTextActive]}>
                    {status === 'all' ? 'Tous' : status === 'upToDate' ? 'À jour' : status === 'expiringSoon' ? 'Bientôt expiré' : 'Expiré'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Sort By */}
            <Text style={styles.filterSectionTitle}>Trier par</Text>
            <View style={styles.filterChipsRow}>
              {(['createdAt', 'date', 'title'] as const).map(sort => (
                <Pressable
                  key={sort}
                  style={[styles.filterChip, tempSortBy === sort && styles.filterChipActive]}
                  onPress={() => setTempSortBy(sort)}
                >
                  <Text style={[styles.filterChipText, tempSortBy === sort && styles.filterChipTextActive]}>
                    {sort === 'createdAt' ? 'Date d\'ajout' : sort === 'date' ? 'Date d\'événement' : 'Nom'}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Sort Order */}
            <Text style={styles.filterSectionTitle}>Ordre</Text>
            <View style={styles.filterChipsRow}>
              {(['desc', 'asc'] as const).map(order => (
                <Pressable
                  key={order}
                  style={[styles.filterChip, tempSortOrder === order && styles.filterChipActive]}
                  onPress={() => setTempSortOrder(order)}
                >
                  <Text style={[styles.filterChipText, tempSortOrder === order && styles.filterChipTextActive]}>
                    {order === 'desc' ? 'Décroissant' : 'Croissant'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <View style={{ height: 40 }} />
          </ScrollView>

          <View style={styles.modalFooter}>
            <AppButton
              title="Réinitialiser"
              variant="outline"
              onPress={resetFilters}
              style={styles.modalFooterBtn}
            />
            <AppButton
              title="Appliquer"
              onPress={applyFilters}
              style={styles.modalFooterBtn}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.mdLg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    zIndex: 10,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.round,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.soft,
  },
  activeFilterDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
  },
  headerTitle: {
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  searchContainer: {
    paddingHorizontal: spacing.mdLg,
    paddingVertical: spacing.sm,
    zIndex: 10,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    height: 50,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    color: colors.text,
    fontSize: typography.sizes.body,
  },
  clearInputIcon: {
    padding: spacing.xs,
  },
  scrollContent: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingVertical: spacing.md,
    paddingBottom: spacing.xl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.mdLg,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  actionText: {
    color: colors.primary,
    fontWeight: typography.weights.medium,
    fontSize: typography.sizes.small,
  },
  recentSearchesScroll: {
    paddingVertical: spacing.xs,
  },
  recentSearchesContent: {
    gap: spacing.sm,
    paddingHorizontal: spacing.mdLg,
  },
  recentSearchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  recentSearchText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    marginLeft: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flexBasis: '47%',
  },
  resultsContainer: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    overflow: 'hidden',
    ...shadows.soft,
  },
  resultCard: {
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  resultCardPressed: {
    backgroundColor: colors.background,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  resultInfo: {
    flex: 1,
    marginRight: spacing.sm,
  },
  resultTitle: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    color: colors.text,
    marginBottom: 2,
  },
  resultSubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  chevron: {
    marginLeft: spacing.xs,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyStateTitle: {
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptyStateText: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  clearSearchBtn: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  clearSearchBtnText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  tipCardWrapper: {
    backgroundColor: colors.primarySoft,
  },
  tipCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipIcon: {
    marginRight: spacing.md,
    width: 48,
    height: 48,
    borderRadius: radii.round,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCopy: {
    flex: 1,
  },
  tipTitle: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: 4,
  },
  tipDescription: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.body,
  },
  
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.background,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '80%',
    ...shadows.card,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.mdLg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  modalScroll: {
    padding: spacing.mdLg,
  },
  filterSectionTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.round,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  filterChipTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: spacing.mdLg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
    paddingBottom: spacing.xl,
  },
  modalFooterBtn: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
});
