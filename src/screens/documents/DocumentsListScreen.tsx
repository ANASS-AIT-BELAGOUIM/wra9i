import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  AppCard,
  AppHeader,
  AppInput,
  Screen,
  StateView,
} from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, componentSizes, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { DocumentStatus } from '@/types/models';
import { formatDate, getDocumentStatus } from '@/utils/date';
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
  const { documents, error, loading, retry } = useDocuments();
  const { vehicles } = useVehicle();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const vehicleId = route.params?.vehicleId;
  const scopedDocuments = vehicleId
    ? documents.filter((document) => document.vehicleId === vehicleId)
    : documents;

  const visibleDocuments = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('fr');
    return scopedDocuments.filter((document) => {
      const matchesStatus =
        filter === 'all' || getDocumentStatus(document.expirationDate) === filter;
      const matchesSearch =
        !normalized ||
        [document.type, document.number, document.issuer]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('fr')
          .includes(normalized);
      return matchesStatus && matchesSearch;
    });
  }, [filter, query, scopedDocuments]);

  return (
    <Screen>
      <AppHeader
        action={
          <Pressable
            accessibilityLabel="Ajouter un document"
            onPress={() => navigation.navigate('AddDocument', { vehicleId })}
            style={styles.addButton}
          >
            <Ionicons color={colors.white} name="add" size={24} />
          </Pressable>
        }
        onBack={() => navigation.goBack()}
        subtitle={`${scopedDocuments.length} document${scopedDocuments.length > 1 ? 's' : ''}`}
        title="Documents"
      />
      {loading ? (
        <StateView description="Chargement des documents." loading title="Chargement" />
      ) : error ? (
        <StateView
          actionLabel="Réessayer"
          description={error}
          onAction={() => void retry()}
          title="Chargement impossible"
          tone="error"
        />
      ) : scopedDocuments.length === 0 ? (
        <StateView
          actionLabel="Ajouter un document"
          description="Ajoutez une assurance, une carte grise ou une visite technique."
          icon="document-text-outline"
          onAction={() => navigation.navigate('AddDocument', { vehicleId })}
          title="Aucun document"
        />
      ) : (
        <>
          <AppInput
            leftAccessory={
              <Ionicons color={colors.textMuted} name="search-outline" size={20} />
            }
            onChangeText={setQuery}
            placeholder="Rechercher un document"
            value={query}
          />
          <View style={styles.filters}>
            {filters.map((item) => (
              <Pressable
                key={item.key}
                onPress={() => setFilter(item.key)}
                style={[
                  styles.filter,
                  filter === item.key && styles.filterSelected,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === item.key && styles.filterTextSelected,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
          {visibleDocuments.length === 0 ? (
            <StateView
              actionLabel="Réinitialiser"
              description="Essayez un autre mot-clé ou un autre statut."
              icon="search-outline"
              onAction={() => {
                setQuery('');
                setFilter('all');
              }}
              title="Aucun résultat trouvé"
            />
          ) : (
            visibleDocuments.map((document) => {
              const status = getDocumentStatus(document.expirationDate);
              const vehicle = vehicles.find(
                (item) => item.id === document.vehicleId,
              );
              return (
                <AppCard
                  key={document.id}
                  onPress={() =>
                    navigation.navigate('ViewDocument', {
                      documentId: document.id,
                    })
                  }
                  style={styles.document}
                >
                  <View style={[styles.icon, styles[`icon_${status}`]]}>
                    <Ionicons
                      color={getStatusColor(status)}
                      name="document-text-outline"
                      size={25}
                    />
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.documentTitle}>{document.type}</Text>
                    <Text style={styles.documentMeta}>
                      {vehicle
                        ? vehicleName(vehicle.brand, vehicle.model)
                        : 'Véhicule supprimé'}
                    </Text>
                    <Text style={styles.documentMeta}>
                      Échéance : {formatDate(document.expirationDate)}
                    </Text>
                  </View>
                  <Text style={[styles.status, { color: getStatusColor(status) }]}>
                    {getStatusLabel(status)}
                  </Text>
                </AppCard>
              );
            })
          )}
        </>
      )}
    </Screen>
  );
}

function getStatusColor(status: DocumentStatus) {
  if (status === 'expired') return colors.danger;
  if (status === 'expiringSoon') return colors.warning;
  return colors.success;
}

function getStatusLabel(status: DocumentStatus) {
  if (status === 'expired') return 'Expiré';
  if (status === 'expiringSoon') return 'Bientôt';
  return 'À jour';
}

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.button,
    height: componentSizes.iconButton,
    justifyContent: 'center',
    width: componentSizes.iconButton,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filter: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.round,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  filterSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  filterTextSelected: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
  document: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  icon: {
    alignItems: 'center',
    borderRadius: radii.sm,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  icon_upToDate: {
    backgroundColor: colors.successSoft,
  },
  icon_expiringSoon: {
    backgroundColor: colors.warningSoft,
  },
  icon_expired: {
    backgroundColor: colors.dangerSoft,
  },
  copy: {
    flex: 1,
    gap: spacing.xs,
  },
  documentTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  documentMeta: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  status: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
});
