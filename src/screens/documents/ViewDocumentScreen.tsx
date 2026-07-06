import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AppButton, AppCard, AppHeader, Screen, StateView } from '@/components';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { colors, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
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
      <AppHeader onBack={() => navigation.goBack()} title={document.type} />
      <AppCard style={styles.hero}>
        <Ionicons
          color={
            status === 'expired'
              ? colors.danger
              : status === 'expiringSoon'
                ? colors.warning
                : colors.success
          }
          name="document-text-outline"
          size={46}
        />
        <Text style={styles.status}>
          {status === 'expired'
            ? 'Expiré'
            : status === 'expiringSoon'
              ? 'Expire bientôt'
              : 'À jour'}
        </Text>
      </AppCard>
      <AppCard style={styles.details}>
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
          label="PDF"
          value={document.fileName ?? 'Aucun repère PDF'}
        />
      </AppCard>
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
    </Screen>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detail}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  status: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  details: {
    gap: spacing.md,
  },
  detail: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    gap: spacing.xs,
    paddingBottom: spacing.md,
  },
  label: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  value: {
    color: colors.text,
    fontSize: typography.sizes.body,
  },
});
