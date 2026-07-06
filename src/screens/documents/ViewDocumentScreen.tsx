import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import {
  getDocumentStatus,
  useDocuments,
  type DocumentStatus,
  type VehicleDocument,
} from '@/context/DocumentContext';
import { useNotifications } from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { BottomTabParamList, RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'ViewDocument'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];


const zoomLevels = [75, 100, 125, 150];

const statusConfig: Record<
  DocumentStatus,
  { color: string; label: string; soft: string }
> = {
  current: { color: '#08B968', label: 'À jour', soft: '#E9FAF2' },
  expired: { color: colors.danger, label: 'Expiré', soft: colors.dangerSoft },
  soon: {
    color: '#F28C00',
    label: 'Bientôt expiré',
    soft: colors.warningSoft,
  },
};

export function ViewDocumentScreen({ navigation, route }: Props) {
  const { width } = useWindowDimensions();
  const { deleteDocument, documents } = useDocuments();
  const { unreadCount } = useNotifications();
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomIndex, setZoomIndex] = useState(1);

  const document = documents.find((item) => item.id === route.params?.documentId);

  const openTab = (screen: keyof BottomTabParamList) => {
    navigation.replace('MainTabs', { screen });
  };

  if (!document) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Ionicons color="#91A2BE" name="document-outline" size={52} />
          <Text style={styles.notFoundTitle}>Document introuvable</Text>
          <Pressable
            onPress={() => openTab('Documents')}
            style={styles.notFoundButton}
          >
            <Text style={styles.notFoundButtonText}>Voir mes documents</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const documentStatus = getDocumentStatus(document.expiryDate);
  const status = statusConfig[documentStatus];
  const totalPages = getPageCount(document.pages);
  const zoom = zoomLevels[zoomIndex];
  const basePreviewWidth = Math.min(Math.max(width - 48, 300), 720);
  const previewWidth = basePreviewWidth * (zoom / 100);

  const goBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      openTab('Documents');
    }
  };

  const openOriginalFile = async () => {
    if (!document.fileUri) {
      Alert.alert(
        'Fichier indisponible',
        'Le fichier original n’est pas disponible pour cet ancien document.',
      );
      return;
    }

    try {
      await Linking.openURL(document.fileUri);
    } catch {
      Alert.alert(
        'Ouverture impossible',
        'Le PDF ne peut pas être ouvert sur cet appareil.',
      );
    }
  };

  const confirmDelete = () => {
    setActionSheetVisible(false);
    Alert.alert(
      'Supprimer le document ?',
      'Cette action est définitive. Le document sera retiré de votre liste.',
      [
        { style: 'cancel', text: 'Annuler' },
        {
          style: 'destructive',
          text: 'Supprimer',
          onPress: () => {
            deleteDocument(document.id);
            openTab('Documents');
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="arrow-back"
          onPress={goBack}
        />
        <Text style={styles.headerTitle}>Voir document</Text>
        <View>
          <HeaderButton
            accessibilityLabel="Ouvrir les notifications"
            icon="notifications-outline"
            onPress={() => navigation.navigate('NotificationsList')}
          />
          {unreadCount > 0 ? <View style={styles.notificationDot} /> : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <FileSummary
          document={document}
          onOpenFile={openOriginalFile}
          status={status}
        />

        <View style={styles.toolbar}>
          <Pressable
            accessibilityLabel="Ouvrir le fichier PDF"
            onPress={openOriginalFile}
            style={({ pressed }) => [
              styles.toolButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color="#173A78" name="document-outline" size={24} />
          </Pressable>

          <View style={styles.pagination}>
            <Pressable
              accessibilityLabel="Page précédente"
              disabled={currentPage <= 1}
              onPress={() => setCurrentPage((page) => Math.max(1, page - 1))}
              style={({ pressed }) => [
                styles.pageButton,
                currentPage <= 1 && styles.disabled,
                pressed && currentPage > 1 && styles.pressed,
              ]}
            >
              <Ionicons color="#506B9D" name="arrow-back" size={22} />
            </Pressable>
            <View style={styles.pagePill}>
              <Text style={styles.pageText}>
                {currentPage} / {totalPages}
              </Text>
            </View>
            <Pressable
              accessibilityLabel="Page suivante"
              disabled={currentPage >= totalPages}
              onPress={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              style={({ pressed }) => [
                styles.pageButton,
                currentPage >= totalPages && styles.disabled,
                pressed && currentPage < totalPages && styles.pressed,
              ]}
            >
              <Ionicons color="#506B9D" name="arrow-forward" size={22} />
            </Pressable>
          </View>

          <Pressable
            accessibilityLabel="Changer le niveau de zoom"
            onPress={() =>
              setZoomIndex((index) => (index + 1) % zoomLevels.length)
            }
            style={({ pressed }) => [
              styles.zoomButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.zoomText}>{zoom}%</Text>
            <Ionicons color="#506B9D" name="chevron-down" size={19} />
          </Pressable>

          <Pressable
            accessibilityLabel="Actions du document"
            onPress={() => setActionSheetVisible(true)}
            style={({ pressed }) => [
              styles.moreButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color="#506B9D" name="ellipsis-vertical" size={26} />
          </Pressable>
        </View>

        <DocumentInformation document={document} status={status} />

        <View style={styles.previewSection}>
          <View style={styles.previewHeading}>
            <Text style={styles.previewTitle}>Aperçu du document</Text>
            <Text style={styles.previewPage}>Page {currentPage}</Text>
          </View>
          <ScrollView
            contentContainerStyle={[styles.previewScrollContent, { flex: 1 }]}
            horizontal
            showsHorizontalScrollIndicator={zoom > 100}
          >
            <View style={[styles.previewPaper, { width: previewWidth, flex: 1, padding: 0, overflow: 'hidden' }]}>
              {document.fileUri ? (
                Platform.OS === 'web' ? (
                  // @ts-ignore: iframe is perfectly valid on react-native-web
                  <iframe src={document.fileUri} style={{ width: '100%', height: '100%', border: 'none' }} />
                ) : (
                  <WebView 
                    source={{ uri: document.fileUri }} 
                    style={{ flex: 1, width: '100%', height: '100%' }} 
                    originWhitelist={['*']}
                    allowFileAccess={true}
                    allowUniversalAccessFromFileURLs={true}
                    allowFileAccessFromFileURLs={true}
                  />
                )
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
                  <Ionicons name="document-text" size={100} color={colors.primarySoft} />
                  <Text style={{ marginTop: 16, color: colors.primary, fontSize: 16, fontWeight: 'bold', paddingHorizontal: 20, textAlign: 'center' }}>
                    {document.fileName ?? `${document.title}.pdf`}
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      <DocumentTabBar onSelect={openTab} />

      <DocumentActionsSheet
        onClose={() => setActionSheetVisible(false)}
        onDelete={confirmDelete}
        onEdit={() => {
          setActionSheetVisible(false);
          navigation.navigate('EditDocument', { documentId: document.id });
        }}
        visible={actionSheetVisible}
      />
    </SafeAreaView>
  );
}

function FileSummary({
  document,
  onOpenFile,
  status,
}: {
  document: VehicleDocument;
  onOpenFile: () => void;
  status: (typeof statusConfig)[DocumentStatus];
}) {
  return (
    <View style={styles.fileCard}>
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
      <View style={styles.fileStatus}>
        <View style={[styles.statusPill, { backgroundColor: status.soft }]}>
          <Text style={[styles.statusText, { color: status.color }]}>
            {status.label}
          </Text>
        </View>
        <Text style={styles.expiryDate}>{formatDate(document.expiryDate)}</Text>
      </View>
      <Pressable
        accessibilityLabel="Ouvrir le PDF"
        onPress={onOpenFile}
        style={({ pressed }) => [
          styles.downloadButton,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons color="#173A78" name="download-outline" size={26} />
      </Pressable>
    </View>
  );
}

function DocumentInformation({
  document,
  status,
}: {
  document: VehicleDocument;
  status: (typeof statusConfig)[DocumentStatus];
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoHeading}>
        <View style={styles.infoHeadingIcon}>
          <Ionicons color={colors.primary} name="information-circle-outline" size={21} />
        </View>
        <Text style={styles.infoTitle}>Informations du document</Text>
      </View>
      <InfoRow label="Type" value={document.title} />
      <InfoRow label="Numéro" value={document.number} />
      <InfoRow label="Émetteur" value={document.issuer} />
      <InfoRow label="Expiration" value={formatDate(document.expiryDate)} />
      <InfoRow
        label="Statut"
        value={status.label}
        valueColor={status.color}
      />
      <InfoRow
        label="Ajouté le"
        last
        value={formatDateTime(document.addedAt)}
      />
    </View>
  );
}

function InfoRow({
  label,
  last = false,
  value,
  valueColor,
}: {
  label: string;
  last?: boolean;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={[styles.infoRow, !last && styles.infoDivider]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text
        numberOfLines={2}
        style={[styles.infoValue, valueColor ? { color: valueColor } : null]}
      >
        {value}
      </Text>
    </View>
  );
}

function DocumentActionsSheet({
  onClose,
  onDelete,
  onEdit,
  visible,
}: {
  onClose: () => void;
  onDelete: () => void;
  onEdit: () => void;
  visible: boolean;
}) {
  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <Pressable onPress={onClose} style={styles.sheetOverlay}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={styles.actionSheet}
        >
          <View style={styles.sheetHandle} />
          <Text style={styles.sheetTitle}>Actions du document</Text>
          <Text style={styles.sheetSubtitle}>
            Choisissez l’action que vous souhaitez effectuer.
          </Text>

          <Pressable
            accessibilityRole="button"
            onPress={onEdit}
            style={({ pressed }) => [
              styles.sheetAction,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.editActionIcon}>
              <Ionicons color={colors.primary} name="create-outline" size={24} />
            </View>
            <View style={styles.sheetActionCopy}>
              <Text style={styles.editActionTitle}>Modifier le document</Text>
              <Text style={styles.sheetActionText}>
                Mettre à jour ses informations
              </Text>
            </View>
            <Ionicons color="#7187A8" name="chevron-forward" size={22} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onDelete}
            style={({ pressed }) => [
              styles.sheetAction,
              styles.deleteAction,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.deleteActionIcon}>
              <Ionicons color={colors.danger} name="trash-outline" size={24} />
            </View>
            <View style={styles.sheetActionCopy}>
              <Text style={styles.deleteActionTitle}>Supprimer le document</Text>
              <Text style={styles.sheetActionText}>
                Retirer définitivement ce document
              </Text>
            </View>
            <Ionicons color={colors.danger} name="chevron-forward" size={22} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onClose}
            style={({ pressed }) => [
              styles.cancelButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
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
      style={({ pressed }) => [
        styles.headerButton,
        pressed && styles.pressed,
      ]}
    >
      <Ionicons color="#173A78" name={icon} size={25} />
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

function DocumentTabBar({
  onSelect,
}: {
  onSelect: (screen: keyof BottomTabParamList) => void;
}) {
  return (
    <View style={styles.tabBar}>
      {tabItems.map((item) => {
        const active = item.screen === 'Documents';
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
                active && styles.tabLabelActive,
                isAdd && styles.addTabLabel,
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

function getPageCount(value?: string) {
  const count = Number(value?.match(/\d+/)?.[0] ?? 1);
  return Math.max(1, count);
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function formatDateTime(value?: string) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    backgroundColor: colors.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerTitle: {
    color: '#071F69',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E8EEF8',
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
    right: -2,
    top: -2,
    width: 12,
  },
  content: {
    alignSelf: 'center',
    backgroundColor: '#F6F8FC',
    gap: spacing.md,
    maxWidth: 820,
    padding: spacing.md,
    paddingBottom: spacing.xl,
    width: '100%',
  },
  fileCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    padding: spacing.md,
    ...shadows.soft,
  },
  pdfIcon: {
    alignItems: 'center',
    backgroundColor: '#EF2436',
    borderRadius: radii.sm,
    height: 62,
    justifyContent: 'center',
    width: 56,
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
  },
  fileStatus: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  statusPill: {
    borderRadius: radii.round,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.xs,
  },
  statusText: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.bold,
  },
  expiryDate: {
    color: '#5D73A1',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.semibold,
  },
  downloadButton: {
    alignItems: 'center',
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  toolbar: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
    padding: spacing.sm,
    ...shadows.soft,
  },
  toolButton: {
    alignItems: 'center',
    borderColor: '#E5ECF6',
    borderRadius: radii.sm,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pagination: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    maxWidth: 185,
  },
  pageButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  pagePill: {
    alignItems: 'center',
    backgroundColor: '#F0F3F9',
    borderRadius: radii.round,
    justifyContent: 'center',
    minHeight: 36,
    minWidth: 72,
    paddingHorizontal: spacing.mdSm,
  },
  pageText: {
    color: '#506B9D',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  zoomButton: {
    alignItems: 'center',
    borderColor: '#E5ECF6',
    borderRadius: radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.xs,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  zoomText: {
    color: '#506B9D',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  moreButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 34,
  },
  disabled: {
    opacity: 0.3,
  },
  infoCard: {
    backgroundColor: colors.white,
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  infoHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  infoHeadingIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  infoTitle: {
    color: '#071F69',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 50,
  },
  infoDivider: {
    borderBottomColor: '#E8EEF7',
    borderBottomWidth: 1,
  },
  infoLabel: {
    color: '#7182B2',
    flex: 1,
    fontSize: typography.sizes.small,
  },
  infoValue: {
    color: '#173A78',
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
    textAlign: 'right',
  },
  previewSection: {
    gap: spacing.mdSm,
  },
  previewHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  previewTitle: {
    color: '#071F69',
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  previewPage: {
    color: '#7182B2',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  previewScrollContent: {
    minWidth: '100%',
    padding: spacing.xs,
  },
  previewPaper: {
    aspectRatio: 1,
    backgroundColor: colors.white,
    borderRadius: radii.xs,
    overflow: 'hidden',
    ...shadows.card,
  },
  previewImage: {
    height: '100%',
    width: '100%',
  },
  sheetOverlay: {
    backgroundColor: 'rgba(7, 31, 76, 0.45)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    padding: spacing.mdLg,
    paddingBottom: spacing.xl,
  },
  sheetHandle: {
    alignSelf: 'center',
    backgroundColor: '#D7DFEC',
    borderRadius: radii.round,
    height: 5,
    marginBottom: spacing.lg,
    width: 48,
  },
  sheetTitle: {
    color: '#071F69',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  sheetSubtitle: {
    color: '#7182B2',
    fontSize: typography.sizes.small,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
  },
  sheetAction: {
    alignItems: 'center',
    borderColor: '#E5ECF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 76,
    padding: spacing.md,
  },
  deleteAction: {
    marginTop: spacing.mdSm,
  },
  editActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  deleteActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  sheetActionCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  editActionTitle: {
    color: '#173A78',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  deleteActionTitle: {
    color: colors.danger,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  sheetActionText: {
    color: '#7182B2',
    fontSize: typography.sizes.caption,
  },
  cancelButton: {
    alignItems: 'center',
    backgroundColor: '#F2F5F9',
    borderRadius: radii.md,
    justifyContent: 'center',
    marginTop: spacing.md,
    minHeight: 52,
  },
  cancelButtonText: {
    color: '#173A78',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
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
  notFoundButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: spacing.xl,
  },
  notFoundButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.72,
  },
});
