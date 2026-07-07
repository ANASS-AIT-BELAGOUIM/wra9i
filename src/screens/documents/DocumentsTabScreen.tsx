import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

import { AppCard, AppHeader, AppInput, Badge, Screen } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { DocumentStatus } from '@/types/models';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate, getDocumentStatus } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Filter = 'all' | DocumentStatus;

const filters: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Tous' },
  { key: 'upToDate', label: 'À jour' },
  { key: 'expiringSoon', label: 'Bientôt expirés' },
  { key: 'expired', label: 'Expirés' },
];

export function DocumentsTabScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { documents, error, loading } = useDocuments();
  const { vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = useMemo(() => {
    let result = documents;
    if (filter !== 'all') {
      result = result.filter(
        (doc) => getDocumentStatus(doc.expirationDate) === filter,
      );
    }
    if (query.trim()) {
      const lower = query.toLowerCase();
      result = result.filter(
        (doc) =>
          doc.type.toLowerCase().includes(lower) ||
          (doc.number && doc.number.toLowerCase().includes(lower)) ||
          (doc.issuer && doc.issuer.toLowerCase().includes(lower)),
      );
    }
    return result;
  }, [documents, filter, query]);

  const stats = useMemo(() => {
    return documents.reduce(
      (acc, doc) => {
        acc.total++;
        const status = getDocumentStatus(doc.expirationDate);
        if (status === 'upToDate') acc.upToDate++;
        if (status === 'expiringSoon') acc.expiringSoon++;
        if (status === 'expired') acc.expired++;
        return acc;
      },
      { total: 0, upToDate: 0, expiringSoon: 0, expired: 0 }
    );
  }, [documents]);

  const getDocIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('assurance')) return { name: 'shield-checkmark-outline', color: colors.primary };
    if (t.includes('technique')) return { name: 'car-outline', color: colors.success };
    if (t.includes('circulation')) return { name: 'calendar-outline', color: colors.warning };
    if (t.includes('taxe')) return { name: 'cash-outline', color: '#8b5cf6' };
    if (t.includes('visite')) return { name: 'document-text-outline', color: colors.danger };
    if (t.includes('transport')) return { name: 'map-outline', color: '#f59e0b' };
    if (t.includes('carte grise')) return { name: 'people-outline', color: colors.primary };
    return { name: 'ellipsis-horizontal', color: colors.textSecondary };
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.headerSpacer} />
        <Text style={styles.headerTitle}>Documents</Text>
        <Pressable style={styles.bellButton}>
          <Ionicons name="notifications-outline" size={24} color={colors.primary} />
          <View style={styles.bellDot} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.searchRow}>
          <View style={styles.searchInput}>
            <AppInput
              leftAccessory={<Ionicons color={colors.textSecondary} name="search-outline" size={20} />}
              onChangeText={setQuery}
              placeholder="Rechercher un document, numéro, type..."
              value={query}
            />
          </View>
          <Pressable style={styles.filterButton}>
            <Ionicons name="filter-outline" size={20} color={colors.primary} />
          </Pressable>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: '#f0f5ff' }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#e0ebff' }]}>
              <Ionicons name="document-text-outline" size={20} color={colors.primary} />
            </View>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: colors.primary }]}>Total</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#f0fdf4' }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#dcfce7' }]}>
              <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            </View>
            <Text style={styles.statValue}>{stats.upToDate}</Text>
            <Text style={[styles.statLabel, { color: colors.success }]}>À jour</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#fffbeb' }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#fef3c7' }]}>
              <Ionicons name="time-outline" size={20} color={colors.warning} />
            </View>
            <Text style={styles.statValue}>{stats.expiringSoon}</Text>
            <Text style={[styles.statLabel, { color: colors.warning }]}>Bientôt expirés</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: '#fef2f2' }]}>
            <View style={[styles.statIconWrap, { backgroundColor: '#fee2e2' }]}>
              <MaterialCommunityIcons name="file-cancel-outline" size={20} color={colors.danger} />
            </View>
            <Text style={styles.statValue}>{stats.expired}</Text>
            <Text style={[styles.statLabel, { color: colors.danger }]}>Expirés</Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable key={f.key} onPress={() => setFilter(f.key)} style={styles.tab}>
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {f.label}
                </Text>
                {active && <View style={styles.tabActiveIndicator} />}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Trier par : </Text>
          <Pressable style={styles.sortSelector}>
            <Text style={styles.sortValue}>Date d'expiration</Text>
            <Ionicons name="chevron-down" size={16} color={colors.primary} />
          </Pressable>
          <View style={{ flex: 1 }} />
          <Ionicons name="list-outline" size={24} color={colors.textSecondary} />
        </View>

        {filtered.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Image
              source={require('@/assets/images/documents-empty-illustration.png')}
              style={styles.emptyIllustration}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>Aucun document</Text>
            <Text style={styles.emptyText}>
              Vous n'avez encore ajouté aucun document pour ce véhicule.
            </Text>
          </View>
        ) : (
          filtered.map((doc) => {
            const status = getDocumentStatus(doc.expirationDate);
            const vehicle = vehicles.find((v) => v.id === doc.vehicleId);
            const iconData = getDocIcon(doc.type);
            
            let badgeLabel = 'À jour';
            let badgeVariant: BadgeVariant = 'success';
            if (status === 'expired') {
              badgeLabel = 'Expiré';
              badgeVariant = 'danger';
            } else if (status === 'expiringSoon') {
              badgeLabel = 'Bientôt expiré';
              badgeVariant = 'warning';
            }

            return (
              <Pressable
                key={doc.id}
                onPress={() => navigation.navigate('ViewDocument', { documentId: doc.id })}
                style={styles.docCard}
              >
                <View style={[styles.docIconWrap, { backgroundColor: iconData.color + '15' }]}>
                  <Ionicons name={iconData.name as any} size={24} color={iconData.color} />
                </View>
                <View style={styles.docContent}>
                  <Text style={styles.docTitle} numberOfLines={1}>{doc.type}</Text>
                  <Text style={styles.docIssuer} numberOfLines={1}>
                    {doc.issuer || vehicleName(vehicle?.brand || '', vehicle?.model || '')}
                  </Text>
                  {doc.number ? (
                    <View style={styles.docNumberRow}>
                      <Ionicons name="card-outline" size={14} color={colors.textMuted} />
                      <Text style={styles.docNumberText}>N° {doc.number}</Text>
                    </View>
                  ) : null}
                </View>
                <View style={styles.docRight}>
                  <Badge label={badgeLabel} variant={badgeVariant} />
                  <Text style={styles.docDate}>{formatDate(doc.expirationDate)}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} style={{ marginLeft: spacing.sm }} />
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  headerSpacer: {
    width: 40,
  },
  headerTitle: {
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: radii.round,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  searchInput: {
    flex: 1,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
    gap: spacing.xs,
  },
  statCard: {
    flex: 1,
    borderRadius: radii.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  statIconWrap: {
    width: 32,
    height: 32,
    borderRadius: radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: 18,
    fontWeight: typography.weights.bold,
    color: colors.text,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: typography.weights.medium,
    marginTop: 2,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.mdSm,
    alignItems: 'center',
    position: 'relative',
  },
  tabText: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  tabActiveIndicator: {
    position: 'absolute',
    bottom: 0,
    left: '10%',
    right: '10%',
    height: 2,
    backgroundColor: colors.primary,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  sortLabel: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
  },
  sortSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortValue: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  docIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  docContent: {
    flex: 1,
  },
  docTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: 2,
  },
  docIssuer: {
    fontSize: typography.sizes.small,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  docNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  docNumberText: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
  },
  docRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  docDate: {
    fontSize: typography.sizes.caption,
    color: colors.textMuted,
    marginTop: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
  },
  emptyIllustration: {
    width: 250,
    height: 180,
    marginBottom: spacing.xl,
  },
  emptyTitle: {
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
});
