import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { AppButton, AppCard, AppHeader, Screen } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { useDocuments } from '@/context/DocumentContext';
import { useVehicle } from '@/context/VehicleContext';
import { notificationService } from '@/services/notificationService';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatDate, getDocumentStatus } from '@/utils/date';
import { vehicleName } from '@/utils/vehicle';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentAdded'>;

export function DocumentAddedScreen({ navigation, route }: Props) {
  const { documents } = useDocuments();
  const { vehicles } = useVehicle();
  const { settings } = useAppData();
  
  const document = documents.find(d => d.id === route.params.documentId);
  const vehicle = vehicles.find(v => v.id === document?.vehicleId);

  // [TEST] Schedule a push notification 60s after adding a document in the expiring zone
  useEffect(() => {
    if (!document) return;
    const status = getDocumentStatus(
      document.expirationDate,
      document.type,
      settings.expiringSoonDays ?? 30,
    );
    if (status === 'expiringSoon' || status === 'expired') {
      void notificationService.scheduleImmediateTestReminder(document, vehicle);
    }
  }, [document, vehicle, settings.expiringSoonDays]);

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        title=""
        onBack={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
      />
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark" size={60} color={colors.white} />
        </View>

        <Text style={styles.title}>Document ajouté !</Text>
        
        <Text style={styles.description}>
          Le document a été enregistré et rattaché avec succès au véhicule.
        </Text>

        {document && (
          <AppCard style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <View style={styles.summaryIconWrap}>
                <Ionicons name="document-text-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.summaryTexts}>
                <Text style={styles.summaryType}>{document.type}</Text>
                <Text style={styles.summarySubtitle}>
                  {document.issuer || 'Assurance'} • N° {document.number || '-'}
                </Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Ionicons name="car-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.summaryValue}>
                {vehicle ? vehicleName(vehicle.brand, vehicle.model) : '-'}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={20} color={colors.textSecondary} />
              <Text style={styles.summaryValue}>
                Date d'expiration {formatDate(document.expirationDate)}
              </Text>
            </View>
          </AppCard>
        )}

        {/* Alert Box */}
        <View style={styles.alertBox}>
          <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          <Text style={styles.alertText}>
            Vous recevrez une notification 30 jours avant son expiration.
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <AppButton
          title="Retour à mes documents"
          variant="outline"
          onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
        />
        <AppButton
          title="Ajouter un autre document"
          onPress={() => navigation.replace('AddDocument')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xxl,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: radii.round,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    lineHeight: typography.lineHeights.body,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.md,
  },
  summaryCard: {
    width: '100%',
    padding: spacing.md,
    marginBottom: spacing.lg,
    gap: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  summaryIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radii.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryTexts: {
    flex: 1,
  },
  summaryType: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    color: colors.text,
    marginBottom: 2,
  },
  summarySubtitle: {
    fontSize: typography.sizes.caption,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: typography.sizes.body,
    color: colors.textSecondary,
    fontWeight: typography.weights.medium,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: colors.primarySoft,
    padding: spacing.md,
    borderRadius: radii.md,
    alignItems: 'center',
    gap: spacing.sm,
    width: '100%',
  },
  alertText: {
    flex: 1,
    color: colors.primary,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  actions: {
    padding: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
});
