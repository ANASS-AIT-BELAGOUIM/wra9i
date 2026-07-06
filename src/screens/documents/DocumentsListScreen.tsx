import { Ionicons } from '@expo/vector-icons';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getDocumentStatus,
  useDocuments,
  type DocumentStatus,
  type VehicleDocument,
} from '@/context/DocumentContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type Filter = 'all' | DocumentStatus;

const emptyDocumentsIllustration = require('../../assets/images/documents-empty-illustration-v2.png');

const statusConfig: Record<
  DocumentStatus,
  { color: string; label: string; soft: string }
> = {
  current: {
    color: colors.success,
    label: 'À jour',
    soft: colors.successSoft,
  },
  expired: {
    color: colors.danger,
    label: 'Expiré',
    soft: colors.dangerSoft,
  },
  soon: {
    color: '#F28C00',
    label: 'Bientôt expiré',
    soft: colors.warningSoft,
  },
};

export function DocumentsListScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { documents } = useDocuments();
  const { unreadCount } = useNotifications();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [ascending, setAscending] = useState(true);

  const counts = useMemo(
    () => ({
      current: documents.filter(
        (document) => getDocumentStatus(document.expiryDate) === 'current',
      ).length,
      expired: documents.filter(
        (document) => getDocumentStatus(document.expiryDate) === 'expired',
      ).length,
      soon: documents.filter(
        (document) => getDocumentStatus(document.expiryDate) === 'soon',
      ).length,
    }),
    [documents],
  );

  const filteredDocuments = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('fr');

    return [...documents]
      .filter((document) => {
        const matchesFilter =
          filter === 'all' || getDocumentStatus(document.expiryDate) === filter;
        const matchesQuery =
          !normalizedQuery ||
          [document.title, document.issuer, document.number]
            .join(' ')
            .toLocaleLowerCase('fr')
            .includes(normalizedQuery);
        return matchesFilter && matchesQuery;
      })
      .sort((left, right) => {
        const result =
          new Date(left.expiryDate).getTime() - new Date(right.expiryDate).getTime();
        return ascending ? result : -result;
      });
  }, [ascending, documents, filter, query]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="chevron-back-outline"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Documents</Text>
        <View>
          <HeaderButton
            accessibilityLabel="Ouvrir les notifications"
            icon="notifications-outline"
            onPress={() => navigation.navigate('NotificationsList')}
          />
          {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
        </View>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Ionicons color="#5874A3" name="search-outline" size={26} />
          <TextInput
            onChangeText={setQuery}
            placeholder="Rechercher un document, numéro, type..."
            placeholderTextColor="#8396B7"
            style={styles.searchInput}
            value={query}
          />
          {query ? (
            <Pressable
              accessibilityLabel="Effacer la recherche"
              onPress={() => setQuery('')}
            >
              <Ionicons color="#8396B7" name="close-circle" size={21} />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          accessibilityLabel="Inverser l’ordre de tri"
          accessibilityRole="button"
          onPress={() => setAscending((value) => !value)}
          style={({ pressed }) => [styles.filterButton, pressed && styles.pressed]}
        >
          <Ionicons
            color={colors.text}
            name={ascending ? 'filter-outline' : 'filter'}
            size={26}
          />
        </Pressable>
      </View>

      <View style={styles.statsRow}>
        <StatCard
          color={colors.primary}
          icon="document-text-outline"
          label="Total"
          soft={colors.primarySoft}
          value={documents.length}
        />
        <StatCard
          color={colors.success}
          icon="checkmark-circle-outline"
          label="À jour"
          soft={colors.successSoft}
          value={counts.current}
        />
        <StatCard
          color="#F28C00"
          icon="time-outline"
          label="Bientôt expirés"
          soft={colors.warningSoft}
          value={counts.soon}
        />
        <StatCard
          color={colors.danger}
          icon="document-text-outline"
          label="Expirés"
          soft={colors.dangerSoft}
          value={counts.expired}
        />
      </View>

      <View style={styles.tabs}>
        <StatusTab
          active={filter === 'all'}
          label="Tous"
          onPress={() => setFilter('all')}
        />
        <StatusTab
          active={filter === 'current'}
          label="À jour"
          onPress={() => setFilter('current')}
        />
        <StatusTab
          active={filter === 'soon'}
          label="Bientôt expirés"
          onPress={() => setFilter('soon')}
        />
        <StatusTab
          active={filter === 'expired'}
          label="Expirés"
          onPress={() => setFilter('expired')}
        />
      </View>

      {documents.length === 0 ? (
        <EmptyDocuments onAdd={() => navigation.navigate('AddDocument')} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.sortRow}>
            <Text style={styles.sortLabel}>Trier par :</Text>
            <Text style={styles.sortValue}>Date d’expiration</Text>
            <Ionicons
              color="#5874A3"
              name={ascending ? 'chevron-down' : 'chevron-up'}
              size={19}
            />
          </View>

          {filteredDocuments.length ? (
            filteredDocuments.map((document) => (
              <DocumentCard
                document={document}
                key={document.id}
                onPress={() =>
                  navigation.navigate('ViewDocument', {
                    documentId: document.id,
                  })
                }
              />
            ))
          ) : (
            <View style={styles.noResult}>
              <Ionicons color="#91A2BE" name="search-outline" size={38} />
              <Text style={styles.noResultTitle}>Aucun document trouvé</Text>
              <Text style={styles.noResultText}>
                Modifiez votre recherche ou choisissez un autre statut.
              </Text>
            </View>
          )}
        </ScrollView>
      )}

      <Pressable
        accessibilityLabel="Ajouter un document"
        accessibilityRole="button"
        onPress={() => navigation.navigate('AddDocument')}
        style={({ pressed }) => [
          styles.floatingAdd,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons color={colors.white} name="add" size={34} />
      </Pressable>
    </SafeAreaView>
  );
}

function EmptyDocuments({ onAdd }: { onAdd: () => void }) {
  return (
    <ScrollView
      contentContainerStyle={styles.emptyContent}
      showsVerticalScrollIndicator={false}
    >
      <Image
        accessibilityLabel="Boîte d’archives vide avec des documents et un avion en papier"
        resizeMode="contain"
        source={emptyDocumentsIllustration}
        style={styles.emptyIllustration}
      />
      <Text style={styles.emptyTitle}>Aucun document</Text>
      <Text style={styles.emptyText}>
        Vous n’avez encore ajouté aucun document{'\n'}pour ce véhicule.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onAdd}
        style={({ pressed }) => [
          styles.emptyAddButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons color={colors.white} name="add" size={27} />
        <Text style={styles.emptyAddText}>Ajouter un document</Text>
      </Pressable>
    </ScrollView>
  );
}

function DocumentCard({
  document,
  onPress,
}: {
  document: VehicleDocument;
  onPress: () => void;
}) {
  const status = getDocumentStatus(document.expiryDate);
  const config = statusConfig[status];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.documentCard, pressed && styles.pressed]}
    >
      <View style={[styles.documentIcon, { backgroundColor: config.soft }]}>
        <Ionicons
          color={config.color}
          name={status === 'expired' ? 'document-text' : 'shield-checkmark-outline'}
          size={29}
        />
      </View>
      <View style={styles.documentCopy}>
        <Text numberOfLines={1} style={styles.documentTitle}>
          {document.title}
        </Text>
        <Text numberOfLines={1} style={styles.documentIssuer}>
          {document.issuer}
        </Text>
        <View style={styles.documentNumberRow}>
          <Ionicons color="#7187A8" name="calendar-outline" size={16} />
          <Text numberOfLines={1} style={styles.documentNumber}>
            N° {document.number}
          </Text>
        </View>
      </View>
      <View style={styles.documentStatus}>
        <View style={[styles.statusBadge, { backgroundColor: config.soft }]}>
          <Text style={[styles.statusBadgeText, { color: config.color }]}>
            {config.label}
          </Text>
        </View>
        <Text style={styles.expiryDate}>{formatDate(document.expiryDate)}</Text>
      </View>
      <Ionicons color="#5874A3" name="chevron-forward" size={22} />
    </Pressable>
  );
}

function StatCard({
  color,
  icon,
  label,
  soft,
  value,
}: {
  color: string;
  icon: IoniconName;
  label: string;
  soft: string;
  value: number;
}) {
  return (
    <View style={[styles.statCard, { backgroundColor: soft }]}>
      <View style={[styles.statIcon, { backgroundColor: `${color}12` }]}>
        <Ionicons color={color} name={icon} size={20} />
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text numberOfLines={2} style={[styles.statLabel, { color }]}>
        {label}
      </Text>
    </View>
  );
}

function StatusTab({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.tab}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
      {active ? <View style={styles.activeLine} /> : null}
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
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={25} />
    </Pressable>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },

  headerTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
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
  notificationDot: {
    backgroundColor: colors.danger,
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    height: 11,
    position: 'absolute',
    right: 2,
    top: 0,
    width: 11,
  },
  searchRow: {
    flexDirection: 'row',
    gap: spacing.mdSm,
    paddingHorizontal: spacing.md,
  },
  searchBox: {
    alignItems: 'center',
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 58,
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
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 58,
    justifyContent: 'center',
    width: 58,
    ...shadows.soft,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  statCard: {
    alignItems: 'center',
    borderRadius: radii.md,
    flex: 1,
    minHeight: 82,
    minWidth: 0,
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  statIcon: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  statValue: {
    color: colors.text,
    fontSize: 16,
    fontWeight: typography.weights.bold,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  tabs: {
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    minHeight: 58,
    ...shadows.soft,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    position: 'relative',
  },
  tabText: {
    color: '#7187A8',
    fontSize: 11,
    fontWeight: typography.weights.semibold,
    textAlign: 'center',
  },
  tabTextActive: {
    color: colors.primary,
  },
  activeLine: {
    backgroundColor: colors.primary,
    bottom: 0,
    height: 3,
    left: spacing.xs,
    position: 'absolute',
    right: spacing.xs,
  },
  listContent: {
    gap: spacing.sm,
    padding: spacing.md,
    paddingBottom: 92,
  },
  sortRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 38,
  },
  sortLabel: {
    color: '#7187A8',
    fontSize: typography.sizes.small,
  },
  sortValue: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  documentCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 106,
    padding: spacing.mdSm,
    ...shadows.soft,
  },
  documentIcon: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  documentCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  documentTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  documentIssuer: {
    color: '#7187A8',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  documentNumberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  documentNumber: {
    color: '#7187A8',
    flex: 1,
    fontSize: typography.sizes.caption,
  },
  documentStatus: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  statusBadge: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: typography.weights.bold,
  },
  expiryDate: {
    color: '#5874A3',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  emptyContent: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'flex-start',
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  emptyIllustration: {
    height: 270,
    maxWidth: 360,
    width: '100%',
  },
  emptyTitle: {
    color: '#0B2B5A',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    color: '#7187A8',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  emptyAddButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.mdSm,
    justifyContent: 'center',
    marginTop: spacing.lg,
    maxWidth: 360,
    minHeight: 56,
    paddingHorizontal: spacing.lg,
    width: '78%',
    ...shadows.card,
  },
  emptyAddText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  floatingAdd: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 4,
    bottom: spacing.md,
    height: 60,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.md,
    width: 60,
    ...shadows.floating,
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
  pressed: {
    opacity: 0.72,
  },
});
