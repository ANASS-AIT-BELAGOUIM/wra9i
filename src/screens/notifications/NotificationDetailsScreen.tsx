import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDocuments } from '@/context/DocumentContext';
import {
  useNotifications,
  type AppNotificationType,
} from '@/context/NotificationContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'NotificationDetails'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const typeStyles: Record<
  AppNotificationType,
  { background: string; color: string; icon: IoniconName }
> = {
  alert: {
    background: colors.dangerSoft,
    color: colors.danger,
    icon: 'warning-outline',
  },
  reminder: {
    background: colors.warningSoft,
    color: '#F28C00',
    icon: 'calendar-outline',
  },
};

export function NotificationDetailsScreen({ navigation, route }: Props) {
  const { documents } = useDocuments();
  const { deleteNotification, markAsRead, notifications } = useNotifications();
  const [deleteVisible, setDeleteVisible] = useState(false);
  const notification = notifications.find(
    (item) => item.id === route.params.notificationId,
  );
  const document = documents.find(
    (item) => item.id === notification?.documentId,
  );

  useEffect(() => {
    if (notification) markAsRead(notification.id);
  }, [markAsRead, notification]);

  if (!notification) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.notFound}>
          <Ionicons color="#91A2BE" name="notifications-off-outline" size={52} />
          <Text style={styles.notFoundTitle}>Notification introuvable</Text>
          <Pressable
            onPress={() => navigation.replace('NotificationsList')}
            style={styles.returnButton}
          >
            <Text style={styles.returnButtonText}>Retour aux notifications</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const config = typeStyles[notification.type];

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="chevron-back-outline"
          onPress={() => navigation.goBack()}
        />
        <Text style={styles.headerTitle}>Détails de notification</Text>
        <Pressable
          accessibilityLabel="Supprimer"
          accessibilityRole="button"
          onPress={() => setDeleteVisible(true)}
          style={({ pressed }) => [
            styles.deleteHeaderButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.danger} name="trash-outline" size={22} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: config.background }]}>
            <Ionicons color={config.color} name={config.icon} size={34} />
          </View>
          <View style={styles.heroCopy}>
            <View style={[styles.tag, { backgroundColor: config.background }]}>
              <Text style={[styles.tagText, { color: config.color }]}>
                {notification.tag}
              </Text>
            </View>
            <Text style={styles.heroTitle}>{notification.title}</Text>
            <Text style={styles.heroDate}>
              Échéance : {formatDate(notification.createdAt)}
            </Text>
          </View>
          <Text style={styles.heroDescription}>{notification.description}</Text>
        </View>

        <Text style={styles.sectionTitle}>Détails</Text>
        <View style={styles.detailsCard}>
          <DetailRow
            icon="notifications-outline"
            label="Type"
            value={notification.tag}
          />
          <DetailRow
            icon="calendar-outline"
            label="Date d’échéance"
            value={formatDate(notification.createdAt)}
          />
          {document ? (
            <>
              <DetailRow
                icon="document-text-outline"
                label="Document"
                value={document.title}
              />
              <DetailRow
                icon="barcode-outline"
                label="Numéro"
                value={document.number}
              />
              <DetailRow
                icon="business-outline"
                label="Émetteur"
                last
                value={document.issuer}
              />
            </>
          ) : null}
        </View>

        <View style={[styles.adviceCard, { backgroundColor: config.background }]}>
          <Ionicons color={config.color} name="information-circle-outline" size={26} />
          <View style={styles.adviceCopy}>
            <Text style={[styles.adviceTitle, { color: config.color }]}>
              Action recommandée
            </Text>
            <Text style={styles.adviceText}>
              Consultez le document concerné et mettez à jour sa date après
              renouvellement.
            </Text>
          </View>
        </View>

        {document ? (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.navigate('ViewDocument', { documentId: document.id })
            }
            style={({ pressed }) => [
              styles.documentButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.white} name="document-text-outline" size={22} />
            <Text style={styles.documentButtonText}>Voir le document</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={() => setDeleteVisible(false)}
        transparent
        visible={deleteVisible}
      >
        <Pressable
          onPress={() => setDeleteVisible(false)}
          style={styles.modalBackdrop}
        >
          <Pressable onPress={() => undefined} style={styles.confirmationCard}>
            <View style={styles.deleteIcon}>
              <Ionicons color={colors.danger} name="trash-outline" size={27} />
            </View>
            <Text style={styles.confirmationTitle}>
              Supprimer la notification
            </Text>
            <Text style={styles.confirmationText}>
              Êtes-vous sûr de vouloir supprimer{'\n'}
              <Text style={styles.confirmationName}>{notification.title}</Text>
              {' ?\n'}Cette action est irréversible.
            </Text>
            <View style={styles.confirmationActions}>
              <Pressable
                onPress={() => setDeleteVisible(false)}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={styles.cancelButtonText}>Annuler</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  deleteNotification(notification.id);
                  setDeleteVisible(false);
                  navigation.replace('NotificationsList');
                }}
                style={({ pressed }) => [
                  styles.confirmDeleteButton,
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons color={colors.white} name="trash-outline" size={20} />
                <Text style={styles.confirmDeleteText}>Supprimer</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function DetailRow({
  icon,
  label,
  last = false,
  value,
}: {
  icon: IoniconName;
  label: string;
  last?: boolean;
  value: string;
}) {
  return (
    <View style={[styles.detailRow, !last && styles.detailBorder]}>
      <View style={styles.detailLabel}>
        <Ionicons color="#5874A3" name={icon} size={19} />
        <Text style={styles.detailLabelText}>{label}</Text>
      </View>
      <Text numberOfLines={2} style={styles.detailValue}>
        {value}
      </Text>
    </View>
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
  safeArea: { backgroundColor: colors.white, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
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
  deleteHeaderButton: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.md,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  content: {
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.xxl,
  },
  heroCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  heroIcon: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  heroCopy: { flex: 1, gap: spacing.xs },
  tag: {
    alignSelf: 'flex-start',
    borderRadius: radii.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  tagText: { fontSize: 10, fontWeight: typography.weights.bold },
  heroTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  heroDate: { color: colors.textMuted, fontSize: typography.sizes.caption },
  heroDescription: {
    color: '#466176',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    width: '100%',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderColor: '#E8EFF8',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  detailRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 60,
    paddingVertical: spacing.sm,
  },
  detailBorder: { borderBottomColor: '#E8EFF8', borderBottomWidth: 1 },
  detailLabel: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  detailLabelText: { color: '#5874A3', fontSize: typography.sizes.small },
  detailValue: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
    marginLeft: spacing.md,
    textAlign: 'right',
  },
  adviceCard: {
    alignItems: 'flex-start',
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.mdSm,
    padding: spacing.md,
  },
  adviceCopy: { flex: 1, gap: spacing.xs },
  adviceTitle: {
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  adviceText: {
    color: '#466176',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  documentButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 56,
  },
  documentButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.bold,
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: 'center',
    padding: spacing.mdLg,
  },
  confirmationCard: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.lg,
    gap: spacing.mdSm,
    maxWidth: 560,
    padding: spacing.lg,
    width: '100%',
  },
  deleteIcon: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 62,
    justifyContent: 'center',
    width: 62,
  },
  confirmationTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  confirmationText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.body,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  confirmationName: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  cancelButton: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 52,
  },
  cancelButtonText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  confirmDeleteButton: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderRadius: radii.md,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 52,
  },
  confirmDeleteText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  notFound: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  notFoundTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  returnButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  returnButtonText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  pressed: { opacity: 0.72 },
});
