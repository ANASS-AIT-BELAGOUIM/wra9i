import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  AppCard,
  AppHeader,
  AppInput,
  Badge,
  Screen,
  StateView,
} from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { DocumentStatus } from '@/types/models';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate, getDocumentStatus } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Filter = 'all' | DocumentStatus;

const filters: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Tous' },
  { key: 'upToDate', label: 'À jour' },
  { key: 'expiringSoon', label: 'Bientôt' },
  { key: 'expired', label: 'Expirés' },
];

const statusBadge: Record<DocumentStatus, { label: string; variant: BadgeVariant }> = {
  upToDate: { label: 'À jour', variant: 'success' },
  expiringSoon: { label: 'Bientôt', variant: 'warning' },
  expired: { label: 'Expiré', variant: 'danger' },
};

/**
 * Tab-level Documents screen.
 * Shows ALL documents (no vehicleId filter). Used as a bottom-tab screen.
 */
export function DocumentsTabScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { documents, error, loading, retry } = useDocuments();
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
          (doc.number && doc.number.toLowerCase().includes(lower)),
      );
    }
    return result;
  }, [documents, filter, query]);

  if (loading) {
    return (
      <Screen>
        <StateView
          description="Chargement de vos documents."
          loading
          title="Chargement"
        />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <StateView
          actionLabel="Réessayer"
          description={error}
          icon="alert-circle-outline"
          onAction={() => void retry()}
          title="Impossible de charger vos documents"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader title="Documents" />
      <AppInput
        leftAccessory={<Ionicons color={colors.textSecondary} name="search-outline" size={20} />}
        onChangeText={setQuery}
        placeholder="Rechercher un document..."
        value={query}
      />
      <View style={styles.filterRow}>
        {filters.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterLabel, active && styles.filterLabelActive]}>
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {filtered.length === 0 ? (
        <StateView
          actionLabel="Ajouter un document"
          description="Aucun document trouvé. Ajoutez vos documents pour les gérer facilement."
          icon="document-text-outline"
          onAction={() => navigation.navigate('AddDocument')}
          title="Aucun document"
        />
      ) : (
        filtered.map((doc) => {
          const status = getDocumentStatus(doc.expirationDate);
          const badge = statusBadge[status];
          const vehicle = vehicles.find((v) => v.id === doc.vehicleId);

          return (
            <AppCard
              key={doc.id}
              onPress={() =>
                navigation.navigate('ViewDocument', { documentId: doc.id })
              }
              padding="medium"
            >
              <View style={styles.docRow}>
                <View style={styles.docIcon}>
                  <Ionicons color={colors.primary} name="document-text-outline" size={20} />
                </View>
                <View style={styles.docInfo}>
                  <Text numberOfLines={1} style={styles.docTitle}>
                    {doc.type}
                  </Text>
                  <Text numberOfLines={1} style={styles.docSubtitle}>
                    {vehicle ? vehicleName(vehicle.brand, vehicle.model) : ''} • Expire le {formatDate(doc.expirationDate)}
                  </Text>
                </View>
                <Badge label={badge.label} variant={badge.variant} />
              </View>
            </AppCard>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    backgroundColor: colors.background,
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterChipActive: {
    backgroundColor: colors.primarySoft,
  },
  filterLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  filterLabelActive: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  docRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  docIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  docInfo: {
    flex: 1,
    gap: 2,
  },
  docTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  docSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
});
