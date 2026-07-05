import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import {
  getDocumentStatus,
  useDocuments,
  type DocumentStatus,
} from '@/context/DocumentContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewDocument'>;

const statusConfig: Record<DocumentStatus, { color: string; label: string; soft: string }> = {
  current: { color: colors.success, label: 'À jour', soft: colors.successSoft },
  expired: { color: colors.danger, label: 'Expiré', soft: colors.dangerSoft },
  soon: { color: '#F28C00', label: 'Bientôt expiré', soft: colors.warningSoft },
};

export function ViewDocumentScreen({ route }: Props) {
  const { documents } = useDocuments();
  const document = documents.find((item) => item.id === route.params?.documentId);

  if (!document) {
    return (
      <View style={styles.notFound}>
        <Ionicons color="#91A2BE" name="document-outline" size={52} />
        <Text style={styles.notFoundTitle}>Document introuvable</Text>
      </View>
    );
  }

  const status = statusConfig[getDocumentStatus(document.expiryDate)];

  return (
    <View style={styles.content}>
      <View style={styles.documentHero}>
        <View style={[styles.heroIcon, { backgroundColor: status.soft }]}>
          <Ionicons color={status.color} name="document-text-outline" size={40} />
        </View>
        <Text style={styles.title}>{document.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: status.soft }]}>
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
      </View>

      <View style={styles.detailsCard}>
        <DetailRow
          icon="business-outline"
          label="Organisme émetteur"
          value={document.issuer}
        />
        <View style={styles.divider} />
        <DetailRow
          icon="barcode-outline"
          label="Numéro du document"
          value={document.number}
        />
        <View style={styles.divider} />
        <DetailRow
          icon="calendar-outline"
          label="Date d’expiration"
          value={formatDate(document.expiryDate)}
        />
      </View>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons color={colors.primary} name={icon} size={23} />
      </View>
      <View style={styles.detailCopy}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

const styles = StyleSheet.create({
  content: {
    alignSelf: 'center',
    gap: spacing.lg,
    maxWidth: 680,
    padding: spacing.md,
    width: '100%',
  },
  documentHero: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing.mdSm,
    padding: spacing.lg,
    ...shadows.soft,
  },
  heroIcon: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 82,
    justifyContent: 'center',
    width: 82,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  statusBadge: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  statusText: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 82,
  },
  detailIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  detailCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  detailLabel: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
  },
  detailValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  divider: {
    backgroundColor: '#E8EEF8',
    height: 1,
    marginLeft: 56,
  },
  notFound: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
});
