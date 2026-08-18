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
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate, getDocumentStatus } from '@/utils/date';

const RECENT_SEARCHES_KEY = '@wra9i_recent_searches';

type SearchResultItem = {
  id: string;
  type: 'vehicle' | 'document';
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
  const { vehicles, documents, settings } = useAppData();
  const threshold = settings.expiringSoonDays ?? 30;

  // Filter State
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'vehicle' | 'document'>('all');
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
        status: getDocumentStatus(d.expirationDate, undefined, threshold) as any,
      });
    });

    return items;
  }, [vehicles, documents, threshold]);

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
    }
  };

  const handleCategoryPress = (category: string) => {
    if (category === 'Vehicles') navigation.navigate('MainTabs', { screen: 'Vehicles' });
    if (category === 'Documents') navigation.navigate('MainTabs', { screen: 'Documents' });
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
    (document) => getDocumentStatus(document.expirationDate, undefined, threshold) === 'expired',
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
        <View style={styles.resultTextWrapper}>
          <View style={styles.resultTitleRow}>
            <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
            <Badge label={item.badgeLabel} variant={item.badgeVariant} />
          </View>
          <Text style={styles.resultSubtitle} numberOfLines={1}>{item.subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      </View>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Search Bar */}
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.textSecondary} />
        </Pressable>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            autoFocus
            style={[styles.searchInput, { outlineStyle: 'none' } as any]}
            placeholder="Rechercher véhicule, document..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => saveSearch(searchQuery)}
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          onPress={openFilterModal}
          style={[styles.filterButton, isFilterActive && styles.filterButtonActive]}
        >
          <Ionicons
            name={isFilterActive ? 'funnel' : 'funnel-outline'}
            size={20}
            color={isFilterActive ? colors.white : colors.text}
          />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Active Filters Display Pill */}
        {isFilterActive ? (
          <View style={styles.activeFilterBanner}>
            <View style={styles.activeFilterTextWrapper}>
              <Ionicons name="options-outline" size={14} color={colors.primary} />
              <Text style={styles.activeFilterText}>Filtres personnalisés appliqués</Text>
            </View>
            <Pressable onPress={() => {
              setFilterType('all');
              setFilterStatus('all');
              setSortBy('createdAt');
              setSortOrder('desc');
            }}>
              <Text style={styles.resetFilterText}>Réinitialiser</Text>
            </Pressable>
          </View>
        ) : null}

        {/* Search Results */}
        {searchQuery.trim() || isFilterActive ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Résultats ({filteredItems.length})
            </Text>
            {filteredItems.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="search-outline" size={48} color={colors.textMuted} />
                <Text style={styles.emptyTitle}>Aucun résultat trouvé</Text>
                <Text style={styles.emptySubtitle}>
                  Aucun élément ne correspond à votre recherche "{searchQuery}"
                </Text>
              </View>
            ) : (
              <AppCard padding="none" style={styles.resultsCardContainer}>
                {filteredItems.map((item, index) => renderResultItem(item, index, filteredItems))}
              </AppCard>
            )}
          </View>
        ) : (
          <>
            {/* Quick Access Categories */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Accès rapide</Text>
              <View style={styles.categoriesGrid}>
                <Pressable style={styles.categoryCard} onPress={() => handleCategoryPress('Vehicles')}>
                  <View style={[styles.categoryIcon, { backgroundColor: colors.primarySoft }]}>
                    <Ionicons name="car" size={24} color={colors.primary} />
                  </View>
                  <Text style={styles.categoryTitle}>Véhicules</Text>
                  <Text style={styles.categoryCount}>{vehicles.length}</Text>
                </Pressable>

                <Pressable style={styles.categoryCard} onPress={() => handleCategoryPress('Documents')}>
                  <View style={[styles.categoryIcon, { backgroundColor: `${colors.danger}20` }]}>
                    <Ionicons name="document-text" size={24} color={colors.danger} />
                  </View>
                  <Text style={styles.categoryTitle}>Documents</Text>
                  <Text style={styles.categoryCount}>{documents.length}</Text>
                </Pressable>
              </View>
            </View>

            {/* Quick Overview */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Aperçu rapide</Text>
              <View style={styles.statsGrid}>
                <StatCard
                  actionLabel={hasVehicles ? 'Voir tout' : 'Ajouter'}
                  icon={<Ionicons color={colors.primary} name="car-outline" size={20} />}
                  label="Véhicules"
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
                  style={styles.statCard}
                  value={vehicles.length}
                />
                <StatCard
                  accent="danger"
                  actionLabel="Voir les alertes"
                  icon={<Ionicons color={colors.danger} name="alert-circle-outline" size={20} />}
                  label="Expirés"
                  onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
                  style={styles.statCard}
                  value={expiredDocuments}
                />
              </View>
            </View>

            {/* Recent Searches */}
            {recentSearches.length > 0 ? (
              <View style={styles.section}>
                <View style={styles.sectionHeaderRow}>
                  <Text style={styles.sectionTitle}>Recherches récentes</Text>
                  <Pressable onPress={clearRecentSearches}>
                    <Text style={styles.clearText}>Effacer tout</Text>
                  </Pressable>
                </View>
                <View style={styles.recentTagsWrapper}>
                  {recentSearches.map((search, idx) => (
                    <Pressable
                      key={idx}
                      style={styles.recentTag}
                      onPress={() => setSearchQuery(search)}
                    >
                      <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                      <Text style={styles.recentTagText}>{search}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Recently Added Items */}
            {recentAddedItems.length > 0 ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Ajoutés récemment</Text>
                <AppCard padding="none" style={styles.resultsCardContainer}>
                  {recentAddedItems.map((item, index) => renderResultItem(item, index, recentAddedItems))}
                </AppCard>
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      {/* Advanced Filter Modal */}
      <Modal
        animationType="slide"
        transparent
        visible={filterModalVisible}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setFilterModalVisible(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filtres & Tri</Text>
            <Pressable onPress={() => setFilterModalVisible(false)}>
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          </View>

          <ScrollView style={styles.modalBody}>
            {/* Filter by Type */}
            <Text style={styles.filterSectionTitle}>Type d'élément</Text>
            <View style={styles.filterPillsRow}>
              {[
                { id: 'all', label: 'Tous' },
                { id: 'vehicle', label: 'Véhicules' },
                { id: 'document', label: 'Documents' },
              ].map((type) => (
                <Pressable
                  key={type.id}
                  style={[
                    styles.filterPill,
                    tempFilterType === type.id && styles.filterPillActive,
                  ]}
                  onPress={() => setTempFilterType(type.id as any)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      tempFilterType === type.id && styles.filterPillTextActive,
                    ]}
                  >
                    {type.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Filter by Status */}
            <Text style={styles.filterSectionTitle}>Statut du document</Text>
            <View style={styles.filterPillsRow}>
              {[
                { id: 'all', label: 'Tous' },
                { id: 'upToDate', label: 'À jour' },
                { id: 'expiringSoon', label: 'Bientôt expiré' },
                { id: 'expired', label: 'Expiré' },
              ].map((st) => (
                <Pressable
                  key={st.id}
                  style={[
                    styles.filterPill,
                    tempFilterStatus === st.id && styles.filterPillActive,
                  ]}
                  onPress={() => setTempFilterStatus(st.id as any)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      tempFilterStatus === st.id && styles.filterPillTextActive,
                    ]}
                  >
                    {st.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Sort By */}
            <Text style={styles.filterSectionTitle}>Trier par</Text>
            <View style={styles.filterPillsRow}>
              {[
                { id: 'createdAt', label: "Date d'ajout" },
                { id: 'date', label: "Date d'échéance" },
                { id: 'title', label: 'Titre' },
              ].map((s) => (
                <Pressable
                  key={s.id}
                  style={[
                    styles.filterPill,
                    tempSortBy === s.id && styles.filterPillActive,
                  ]}
                  onPress={() => setTempSortBy(s.id as any)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      tempSortBy === s.id && styles.filterPillTextActive,
                    ]}
                  >
                    {s.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Order */}
            <Text style={styles.filterSectionTitle}>Ordre</Text>
            <View style={styles.filterPillsRow}>
              {[
                { id: 'desc', label: 'Décroissant (plus récents)' },
                { id: 'asc', label: 'Croissant (plus anciens)' },
              ].map((o) => (
                <Pressable
                  key={o.id}
                  style={[
                    styles.filterPill,
                    tempSortOrder === o.id && styles.filterPillActive,
                  ]}
                  onPress={() => setTempSortOrder(o.id as any)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      tempSortOrder === o.id && styles.filterPillTextActive,
                    ]}
                  >
                    {o.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <AppButton
              title="Réinitialiser"
              variant="outline"
              onPress={resetFilters}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Appliquer"
              onPress={applyFilters}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  backButton: {
    padding: spacing.xs,
  },
  searchInputWrapper: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    height: 44,
    paddingHorizontal: spacing.sm,
  },
  searchIcon: {
    marginRight: spacing.xs,
  },
  searchInput: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.body,
    height: '100%',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  content: {
    gap: spacing.lg,
    padding: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeaderRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  clearText: {
    color: colors.danger,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  activeFilterBanner: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  activeFilterTextWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  activeFilterText: {
    color: colors.primary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  resetFilterText: {
    color: colors.primary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
  categoriesGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  categoryCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md,
  },
  categoryIcon: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 48,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 48,
  },
  categoryTitle: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  categoryCount: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
  },
  recentTagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  recentTag: {
    alignItems: 'center',
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.round,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  recentTagText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  resultsCardContainer: {
    overflow: 'hidden',
  },
  resultCard: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    padding: spacing.md,
  },
  resultCardPressed: {
    backgroundColor: colors.backgroundSubtle,
  },
  resultRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  resultIconWrapper: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  resultTextWrapper: {
    flex: 1,
    gap: 2,
  },
  resultTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  resultTitle: {
    color: colors.text,
    flexShrink: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  resultSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginTop: spacing.md,
  },
  emptySubtitle: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  modalOverlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    flex: 1,
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    maxHeight: '80%',
    padding: spacing.lg,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  modalTitle: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
  },
  modalBody: {
    marginBottom: spacing.md,
  },
  filterSectionTitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  filterPill: {
    backgroundColor: colors.backgroundSubtle,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
  },
  filterPillText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  filterPillTextActive: {
    color: colors.white,
    fontWeight: typography.weights.bold,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
