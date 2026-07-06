import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Badge, Screen, StateView } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import type { BadgeVariant } from '@/components/Badge';
import { formatDate, getDocumentStatus } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewDocument'>;

export function ViewDocumentScreen({ navigation, route }: Props) {
  const { deleteDocument, documents } = useDocuments();
  const { vehicles } = useVehicle();
  const document = documents.find((item) => item.id === route.params.documentId);

  if (!document) {
    return (
      <Screen>
        <StateView
          actionLabel="Retour"
          description="Ce document a peut-être été supprimé."
          onAction={() => navigation.goBack()}
          title="Document introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  const vehicle = vehicles.find((item) => item.id === document.vehicleId);
  const status = getDocumentStatus(document.expirationDate);

  // Setup Badge properties
  let badgeLabel = 'À jour';
  let badgeVariant: BadgeVariant = 'success';
  if (status === 'expired') {
    badgeLabel = 'Expiré';
    badgeVariant = 'danger';
  } else if (status === 'expiringSoon') {
    badgeLabel = 'Expire bientôt';
    badgeVariant = 'warning';
  }

  const confirmDelete = () => {
    Alert.alert(
      'Supprimer le document',
      'Le rappel associé sera également supprimé.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            void deleteDocument(document.id)
              .then(() => navigation.goBack())
              .catch(() =>
                Alert.alert(
                  'Suppression impossible',
                  'Vos données sont conservées. Réessayez.',
                ),
              );
          },
        },
      ],
    );
  };

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title={document.type}
        align="center"
      />
      <AppCard style={styles.hero}>
        <View
          style={[
            styles.iconContainer,
            status === 'expired'
              ? styles.iconExpired
              : status === 'expiringSoon'
                ? styles.iconWarning
                : styles.iconSuccess,
          ]}
        >
          <Ionicons
            color={
              status === 'expired'
                ? colors.danger
                : status === 'expiringSoon'
                  ? colors.warning
                  : colors.success
            }
            name="document-text-outline"
            size={40}
          />
        </View>
        <Badge label={badgeLabel} variant={badgeVariant} style={styles.badge} />
      </AppCard>

      <AppCard style={styles.details} padding="large">
        <Detail
          label="Véhicule"
          value={
            vehicle
              ? vehicleName(vehicle.brand, vehicle.model)
              : 'Véhicule introuvable'
          }
        />
        <Detail label="Expiration" value={formatDate(document.expirationDate)} />
        <Detail label="Numéro" value={document.number ?? 'Non renseigné'} />
        <Detail label="Émetteur" value={document.issuer ?? 'Non renseigné'} />
        <Detail label="Notes" value={document.notes ?? 'Aucune note'} />
        <Detail
          label="Repère PDF"
          value={document.fileName ?? 'Aucun repère PDF'}
          isLast
        />
      </AppCard>

      <View style={styles.actions}>
        <AppButton
          onPress={() =>
            navigation.navigate('EditDocument', { documentId: document.id })
          }
          title="Modifier le document"
        />
        <AppButton
          onPress={confirmDelete}
          title="Supprimer le document"
          variant="danger"
        />
      </View>
    </Screen>
  );
}

function Detail({ label, value, isLast = false }: { label: string; value: string; isLast?: boolean }) {
  return (
    <View style={[styles.detail, isLast && styles.detailLast]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.card,
    paddingVertical: spacing.lg,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  iconSuccess: {
    backgroundColor: colors.successSoft,
  },
  iconWarning: {
    backgroundColor: colors.warningSoft,
  },
  iconExpired: {
    backgroundColor: colors.dangerSoft,
  },
  badge: {
    alignSelf: 'center',
  },
  details: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  detail: {
    borderBottomColor: 'rgba(13, 43, 69, 0.05)',
    borderBottomWidth: 1.5,
    gap: spacing.xs,
    paddingBottom: spacing.md,
  },
  detailLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
});
