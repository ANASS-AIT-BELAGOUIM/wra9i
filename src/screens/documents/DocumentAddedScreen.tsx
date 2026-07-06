import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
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
import type { BottomTabParamList, RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DocumentAdded'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const statusConfig: Record<
  DocumentStatus,
  { color: string; icon: IoniconName; label: string; soft: string }
> = {
  current: {
    color: '#08B968',
    icon: 'checkmark-circle-outline',
    label: 'À jour',
    soft: '#E9FAF2',
  },
  expired: {
    color: colors.danger,
    icon: 'alert-circle-outline',
    label: 'Expiré',
    soft: colors.dangerSoft,
  },
  soon: {
    color: '#F28C00',
    icon: 'time-outline',
    label: 'Bientôt expiré',
    soft: colors.warningSoft,
  },
};

export function DocumentAddedScreen({ navigation, route }: Props) {
  const { documents } = useDocuments();
  const { unreadCount } = useNotifications();
  const document = documents.find((item) => item.id === route.params.documentId);

  const openTab = (screen: keyof BottomTabParamList) => {
    navigation.replace('MainTabs', { screen });
  };

  if (!document) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Ionicons color="#91A2BE" name="document-outline" size={52} />
          <Text style={styles.notFoundTitle}>Document introuvable</Text>
          <PrimaryButton
            label="Voir mes documents"
            onPress={() => openTab('Documents')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const status = getDocumentStatus(document.expiryDate);
  const config = statusConfig[status];

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.notificationHeader}>
        <Pressable
          accessibilityLabel="Ouvrir les notifications"
          accessibilityRole="button"
          onPress={() => navigation.navigate('NotificationsList')}
          style={({ pressed }) => [
            styles.notificationButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color="#0B2B5A" name="notifications-outline" size={25} />
        </Pressable>
        {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <SuccessMark />

          <View style={styles.heading}>
            <Text style={styles.title}>Document ajouté avec succès !</Text>
            <Text style={styles.subtitle}>
              Votre document a été enregistré et est maintenant{'\n'}
              disponible dans votre liste.
            </Text>
          </View>

          <DocumentSummary
            config={config}
            document={document}
            status={status}
          />

          <StatusBanner document={document} status={status} />

          <View style={styles.actions}>
            <PrimaryButton
              label="Voir mes documents"
              onPress={() => openTab('Documents')}
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.replace('AddDocument')}
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.secondaryButtonText}>
                Ajouter un autre document
              </Text>
              <Ionicons color={colors.primary} name="arrow-forward" size={24} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <SuccessTabBar activeTab="Documents" onSelect={openTab} />
    </SafeAreaView>
  );
}

function SuccessMark() {
  return (
    <View style={styles.successArea}>
      <View style={[styles.confetti, styles.confettiOne]} />
      <View style={[styles.confetti, styles.confettiTwo]} />
      <View style={[styles.confetti, styles.confettiThree]} />
      <View style={[styles.confetti, styles.confettiFour]} />
      <View style={[styles.confetti, styles.confettiFive]} />
      <View style={[styles.confetti, styles.confettiSix]} />
      <View style={styles.successGlow}>
        <View style={styles.successCircle}>
          <Ionicons color="#08C66A" name="checkmark" size={60} />
        </View>
      </View>
    </View>
  );
}

function DocumentSummary({
  config,
  document,
  status,
}: {
  config: (typeof statusConfig)[DocumentStatus];
  document: VehicleDocument;
  status: DocumentStatus;
}) {
  return (
    <View style={styles.summaryCard}>
      <View style={styles.cardTitleRow}>
        <View style={styles.cardTitleIcon}>
          <Ionicons color={colors.primary} name="document-text-outline" size={20} />
        </View>
        <Text style={styles.cardTitle}>Détails du document</Text>
      </View>

      <View style={styles.fileRow}>
        <View style={styles.pdfIcon}>
          <Ionicons color={colors.white} name="document-text" size={31} />
          <Text style={styles.pdfLabel}>PDF</Text>
        </View>
        <View style={styles.fileCopy}>
          <Text numberOfLines={1} style={styles.fileName}>
            {document.fileName ?? `${document.title}.pdf`}
          </Text>
          <Text style={styles.fileMeta}>
            {document.fileType ?? 'PDF'} • {document.fileSize ?? '—'} •{' '}
            {document.pages ?? '—'}
          </Text>
        </View>
        <View style={[styles.statusPill, { backgroundColor: config.soft }]}>
          <Text style={[styles.statusPillText, { color: config.color }]}>
            {config.label}
          </Text>
        </View>
      </View>

      <View style={styles.details}>
        <DetailRow
          icon="document-text-outline"
          label="Type de document"
          value={document.title}
        />
        <DetailRow
          icon="keypad-outline"
          label="Numéro du document"
          value={document.number}
        />
        <DetailRow
          icon="calendar-outline"
          label="Date d’expiration"
          value={formatDate(document.expiryDate)}
        />
        <DetailRow
          icon="business-outline"
          label="Émetteur"
          value={document.issuer}
        />
        <DetailRow
          icon="time-outline"
          label="Statut"
          value={config.label}
          valueColor={config.color}
          valueIcon={statusConfig[status].icon}
        />
        <DetailRow
          icon="calendar-outline"
          label="Date d’ajout"
          last
          value={formatDateTime(document.addedAt)}
        />
      </View>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  last = false,
  value,
  valueColor,
  valueIcon,
}: {
  icon: IoniconName;
  label: string;
  last?: boolean;
  value: string;
  valueColor?: string;
  valueIcon?: IoniconName;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailDivider]}>
      <View style={styles.detailLabelWrap}>
        <Ionicons color="#7187A8" name={icon} size={20} />
        <Text style={styles.detailLabel}>{label}</Text>
      </View>
      <View style={styles.detailValueWrap}>
        {valueIcon ? (
          <Ionicons color={valueColor} name={valueIcon} size={20} />
        ) : null}
        <Text
          numberOfLines={2}
          style={[styles.detailValue, valueColor ? { color: valueColor } : null]}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

function StatusBanner({
  document,
  status,
}: {
  document: VehicleDocument;
  status: DocumentStatus;
}) {
  const config = statusConfig[status];
  const message =
    status === 'current'
      ? `Ce document est à jour et valide jusqu’au ${formatDate(document.expiryDate)}.\nVous serez notifié avant son expiration.`
      : status === 'soon'
        ? `Ce document expire le ${formatDate(document.expiryDate)}.\nPensez à le renouveler prochainement.`
        : `Ce document a expiré le ${formatDate(document.expiryDate)}.\nVeuillez le renouveler dès que possible.`;

  return (
    <View style={[styles.statusBanner, { backgroundColor: config.soft }]}>
      <Ionicons color={config.color} name="shield-checkmark-outline" size={29} />
      <Text style={[styles.statusBannerText, { color: config.color }]}>
        {message}
      </Text>
    </View>
  );
}

function PrimaryButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.primaryButtonText}>{label}</Text>
      <Ionicons color={colors.white} name="arrow-forward" size={24} />
    </Pressable>
  );
}

const tabItems: {
  icon: IoniconName;
  label: string;
  screen: keyof BottomTabParamList;
}[] = [
  { icon: 'home-outline', label: 'Accueil', screen: 'Dashboard' },
  { icon: 'car-sport-outline', label: 'Véhicules', screen: 'Vehicles' },
  { icon: 'add', label: 'Ajouter', screen: 'Add' },
  { icon: 'document-text', label: 'Documents', screen: 'Documents' },
  { icon: 'person-outline', label: 'Profil', screen: 'Profile' },
];

function SuccessTabBar({
  activeTab,
  onSelect,
}: {
  activeTab: keyof BottomTabParamList;
  onSelect: (screen: keyof BottomTabParamList) => void;
}) {
  return (
    <View style={styles.tabBar}>
      {tabItems.map((item) => {
        const active = item.screen === activeTab;
        const isAdd = item.screen === 'Add';

        return (
          <Pressable
            accessibilityRole="button"
            key={item.screen}
            onPress={() => onSelect(item.screen)}
            style={({ pressed }) => [
              styles.tabItem,
              pressed && styles.pressed,
            ]}
          >
            {isAdd ? (
              <View style={styles.addTabIcon}>
                <Ionicons color={colors.white} name="add" size={34} />
              </View>
            ) : (
              <Ionicons
                color={active ? colors.primary : '#8A9BB7'}
                name={item.icon}
                size={24}
              />
            )}
            <Text
              style={[
                styles.tabLabel,
                active ? styles.tabLabelActive : null,
                isAdd ? styles.addTabLabel : null,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function formatDateTime(value?: string) {
  const date = value ? new Date(value) : new Date();
  const datePart = new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
  const timePart = new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  return `${datePart} à ${timePart}`;
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  notificationHeader: {
    alignItems: 'flex-end',
    alignSelf: 'center',
    maxWidth: 760,
    paddingHorizontal: spacing.mdLg,
    paddingTop: spacing.sm,
    width: '100%',
  },
  notificationButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EEF2F8',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 46,
    justifyContent: 'center',
    width: 46,
    ...shadows.soft,
  },
  notificationDot: {
    backgroundColor: '#F21D2F',
    borderColor: colors.white,
    borderRadius: radii.round,
    borderWidth: 2,
    height: 12,
    position: 'absolute',
    right: spacing.mdLg - 2,
    top: spacing.xs,
    width: 12,
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 760,
    paddingHorizontal: spacing.mdLg,
    width: '100%',
  },
  successArea: {
    alignItems: 'center',
    height: 178,
    justifyContent: 'center',
    position: 'relative',
  },
  successGlow: {
    alignItems: 'center',
    backgroundColor: '#EEFBF5',
    borderRadius: radii.round,
    height: 150,
    justifyContent: 'center',
    width: 150,
  },
  successCircle: {
    alignItems: 'center',
    borderColor: '#08C66A',
    borderRadius: radii.round,
    borderWidth: 6,
    height: 94,
    justifyContent: 'center',
    width: 94,
  },
  confetti: {
    backgroundColor: '#A8EBCB',
    borderRadius: 3,
    height: 10,
    position: 'absolute',
    width: 10,
  },
  confettiOne: {
    left: '22%',
    top: 44,
    transform: [{ rotate: '35deg' }],
  },
  confettiTwo: {
    left: '28%',
    top: 118,
    transform: [{ rotate: '-25deg' }],
  },
  confettiThree: {
    left: '34%',
    top: 22,
    transform: [{ rotate: '20deg' }],
  },
  confettiFour: {
    right: '22%',
    top: 82,
    transform: [{ rotate: '-30deg' }],
  },
  confettiFive: {
    right: '29%',
    top: 30,
    transform: [{ rotate: '25deg' }],
  },
  confettiSix: {
    right: '32%',
    top: 130,
    transform: [{ rotate: '45deg' }],
  },
  heading: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  title: {
    color: '#071F69',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  subtitle: {
    color: '#7182B2',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.medium,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderColor: '#E6ECF5',
    borderRadius: radii.md,
    borderWidth: 1,
    padding: spacing.md,
    ...shadows.card,
  },
  cardTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginBottom: spacing.md,
  },
  cardTitleIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  cardTitle: {
    color: '#071F69',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  fileRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  pdfIcon: {
    alignItems: 'center',
    backgroundColor: '#EF2436',
    borderRadius: radii.sm,
    height: 66,
    justifyContent: 'center',
    width: 58,
  },
  pdfLabel: {
    color: colors.white,
    fontSize: 8,
    fontWeight: typography.weights.bold,
    marginTop: -3,
  },
  fileCopy: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  fileName: {
    color: '#071F69',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  fileMeta: {
    color: '#7182B2',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  statusPill: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
  },
  statusPillText: {
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  details: {
    borderTopColor: '#E8EEF7',
    borderTopWidth: 1,
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 61,
  },
  detailDivider: {
    borderBottomColor: '#E8EEF7',
    borderBottomWidth: 1,
  },
  detailLabelWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    flex: 1,
    paddingRight: spacing.sm,
  },
  detailLabel: {
    color: '#7182B2',
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.medium,
  },
  detailValueWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'flex-end',
    maxWidth: '50%',
  },
  detailValue: {
    color: '#7182B2',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    textAlign: 'right',
  },
  statusBanner: {
    alignItems: 'center',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  statusBannerText: {
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    lineHeight: typography.lineHeights.small,
  },
  actions: {
    gap: spacing.mdSm,
    paddingTop: spacing.xl,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: spacing.md,
    ...shadows.card,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  secondaryButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderRadius: radii.sm,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: spacing.md,
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: '#EEF2F7',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 82,
    paddingBottom: spacing.xs,
    paddingTop: spacing.sm,
    ...shadows.soft,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  tabLabel: {
    color: '#8A9BB7',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
    marginTop: spacing.xs,
  },
  tabLabelActive: {
    color: colors.primary,
  },
  addTabIcon: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 4,
    height: 58,
    justifyContent: 'center',
    marginTop: -31,
    width: 58,
    ...shadows.floating,
  },
  addTabLabel: {
    marginTop: 0,
  },
  notFound: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
    maxWidth: 420,
    padding: spacing.lg,
    width: '100%',
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  pressed: {
    opacity: 0.72,
  },
});
