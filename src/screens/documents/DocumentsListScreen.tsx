import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppHeader, AppInput, Badge, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useDocuments } from '@/context/DocumentContext';
import { useNotifications } from '@/context/NotificationContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import type { DocumentStatus } from '@/types/models';
import { formatDate, getDocumentStatus } from '@/utils/date';
import { navigateToAddDocument } from '@/utils/navigationHelpers';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentsList'>;
type Filter = 'all' | DocumentStatus;

const filters: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Tous' },
  { key: 'upToDate', label: 'À jour' },
  { key: 'expiringSoon', label: 'Bientôt' },
  { key: 'expired', label: 'Expirés' },
];

export function DocumentsListScreen({ navigation, route }: Props) {
  const { documents } = useDocuments();
  const { vehicles } = useVehicle();
  const { notifications } = useNotifications();
  const { settings } = useAppData();
  const threshold = settings.expiringSoonDays ?? 30;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showTabs, setShowTabs] = useState(true);

  /* eslint-disable @typescript-eslint/no-require-imports */
  const emptyIllustration = require('@/assets/images/documents-empty-illustration.png') as number;
  /* eslint-enable @typescript-eslint/no-require-imports */

  const vehicleId = route.params?.vehicleId;
  const scopedDocuments = vehicleId
    ? documents.filter((document) => document.vehicleId === vehicleId)
    : documents;

  const filtered = useMemo(() => {
    let result = scopedDocuments;
    if (filter !== 'all') {
      result = result.filter(
        (doc) => getDocumentStatus(doc.expirationDate, doc.type, threshold) === filter,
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
  }, [scopedDocuments, filter, query, threshold]);

  const stats = useMemo(() => {
    return scopedDocuments.reduce(
      (acc, doc) => {
        acc.total++;
        const status = getDocumentStatus(doc.expirationDate, doc.type, threshold);
        if (status === 'upToDate') acc.upToDate++;
        if (status === 'expiringSoon') acc.expiringSoon++;
        if (status === 'expired') acc.expired++;
        return acc;
      },
      { total: 0, upToDate: 0, expiringSoon: 0, expired: 0 },
    );
  }, [scopedDocuments]);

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
    <Screen scroll={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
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
        title="Documents"
        align="center"
      />

      {scopedDocuments.length === 0 ? (
        <ScrollView contentContainerStyle={styles.emptyScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.emptyContainer}>
            <Image
              source={emptyIllustration}
              style={styles.emptyIllustration}
              resizeMode="contain"
            />
            <Text style={styles.emptyTitle}>Aucun document</Text>
            <Text style={styles.emptyDescription}>
              Ajoutez un document pour suivre vos échéances.
            </Text>
            <AppButton
              onPress={() => void navigateToAddDocument(navigation, vehicleId)}
              title="Ajouter un document"
              leftIcon={<Ionicons name="add" size={20} color={colors.white} />}
              style={styles.emptyBtn}
            />
          </View>
        </ScrollView>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.searchRow}>
            <View style={styles.searchInput}>
              <AppInput
                hideFocusBorder
                leftAccessory={<Ionicons color={colors.textSecondary} name="search-outline" size={18} />}
                onChangeText={setQuery}
                placeholder="Rechercher un document, numéro, type..."
                value={query}
              />
            </View>
            <Pressable
              accessibilityLabel="Filtrer"
              onPress={() => setShowTabs((v) => !v)}
              style={[
                styles.filterButton,
                (showTabs || filter !== 'all') && { borderColor: colors.primary, backgroundColor: colors.primarySoft },
              ]}
            >
              <Ionicons
                name="options-outline"
                size={20}
                color={showTabs || filter !== 'all' ? colors.primary : colors.textSecondary}
              />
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
              <Text style={[styles.statLabel, { color: colors.warning }]}>Bientôt</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: '#fef2f2' }]}>
              <View style={[styles.statIconWrap, { backgroundColor: '#fee2e2' }]}>
                <MaterialCommunityIcons name="file-cancel-outline" size={20} color={colors.danger} />
              </View>
              <Text style={styles.statValue}>{stats.expired}</Text>
              <Text style={[styles.statLabel, { color: colors.danger }]}>Expirés</Text>
            </View>
          </View>

          {showTabs ? (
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
          ) : null}



          {filtered.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>Aucun résultat</Text>
              <Text style={styles.emptyDescription}>
                Aucun document ne correspond à votre recherche.
              </Text>
            </View>
          ) : (
            filtered.map((doc) => {
              const status = getDocumentStatus(doc.expirationDate, doc.type, threshold);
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
                      {vehicle ? vehicleName(vehicle.brand, vehicle.model) : ''}
                    </Text>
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
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  notifDot: {
    backgroundColor: colors.success,
    borderColor: colors.background,
    borderRadius: 4,
    borderWidth: 1.5,
    height: 8,
    position: 'absolute',
    right: 2,
    top: 0,
    width: 8,
  },
  content: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  emptyScroll: {
    flexGrow: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: spacing.lg,
  },
  emptyIllustration: {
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
  searchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
    width: '100%',
  },
  searchInput: {
    flex: 1,
    width: '100%',
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 8,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  statCard: {
    alignItems: 'center',
    borderRadius: radii.md,
    flex: 1,
    paddingVertical: spacing.md,
  },
  statIconWrap: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 32,
    justifyContent: 'center',
    marginBottom: spacing.sm,
    width: 32,
  },
  statValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: typography.weights.bold,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: typography.weights.medium,
    marginTop: 2,
    textAlign: 'center',
  },
  tabContainer: {
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: spacing.mdSm,
    position: 'relative',
  },
  tabText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  tabTextActive: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
  },
  tabActiveIndicator: {
    backgroundColor: colors.primary,
    bottom: 0,
    height: 2,
    left: '10%',
    position: 'absolute',
    right: '10%',
  },
  sortRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: spacing.lg,
  },
  sortLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  sortSelector: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  sortValue: {
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  docCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.card,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  docIconWrap: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 48,
    justifyContent: 'center',
    marginRight: spacing.md,
    width: 48,
  },
  docContent: {
    flex: 1,
  },
  docTitle: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    marginBottom: 2,
  },
  docIssuer: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    marginBottom: 4,
  },
  docNumberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  docNumberText: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
  },
  docRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  docDate: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
    marginTop: 4,
  },
});
