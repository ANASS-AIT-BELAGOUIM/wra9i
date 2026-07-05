import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useVehicle, type Vehicle } from '@/context/VehicleContext';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList, VehicleType } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleDetails'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const vehicleImages: Record<VehicleType, number> = {
  Camion: require('../../assets/images/vehicle-type-truck-3d-v1.png'),
  Moto: require('../../assets/images/vehicle-type-moto-3d-v1.png'),
  Taxi: require('../../assets/images/vehicle-type-taxi-3d-v1.png'),
  Voiture: require('../../assets/images/vehicle-type-car-3d-v1.png'),
};

export function VehicleDetailsScreen({ navigation, route }: Props) {
  const { deleteVehicle, vehicles } = useVehicle();
  const [actionsVisible, setActionsVisible] = useState(false);
  const [deleteConfirmationVisible, setDeleteConfirmationVisible] =
    useState(false);
  const vehicle =
    vehicles.find((item) => item.id === route.params?.vehicleId) ?? vehicles[0];

  if (!vehicle) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons color={colors.primary} name="car-sport-outline" size={42} />
          </View>
          <Text style={styles.emptyTitle}>Véhicule introuvable</Text>
          <Text style={styles.emptyText}>
            Ce véhicule n’est plus disponible dans votre liste.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>Retour aux véhicules</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <HeaderButton
          accessibilityLabel="Retour"
          icon="arrow-back"
          onPress={() => navigation.goBack()}
        />
        <Text numberOfLines={1} style={styles.headerTitle}>
          Détails du véhicule
        </Text>
        <HeaderButton
          accessibilityLabel="Gérer le véhicule"
          icon="ellipsis-horizontal"
          onPress={() => {
            setDeleteConfirmationVisible(false);
            setActionsVisible(true);
          }}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <VehicleHero vehicle={vehicle} />

          <SectionTitle icon="car-sport-outline" title="Informations générales" />
          <View style={styles.generalCard}>
            <InfoCell icon={getVehicleIcon(vehicle.type)} label="Type" value={vehicle.type} />
            <InfoCell
              icon="calendar-outline"
              label="Année"
              right
              value={vehicle.year || 'Non renseignée'}
            />
            <InfoCell icon="diamond-outline" label="Marque" value={vehicle.brand} />
            <InfoCell icon="car-outline" label="Modèle" right value={vehicle.model} />
            <InfoCell
              icon="flash-outline"
              label="Énergie"
              last
              value={vehicle.energy || 'Non renseignée'}
            />
          </View>

          <DetailRow
            icon="card-outline"
            label="Immatriculation"
            trailingIcon="copy-outline"
            value={vehicle.registration}
          />

          <SectionTitle
            action="Voir tout"
            icon="document-text-outline"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
            title="Statut des documents"
          />
          <View style={styles.statusGrid}>
            <StatusCard
              color={colors.danger}
              icon="document-text-outline"
              label="Expirés"
              softColor={colors.dangerSoft}
              value="0"
            />
            <StatusCard
              color="#E87800"
              icon="time-outline"
              label="Bientôt expirés"
              softColor={colors.warningSoft}
              value="0"
            />
            <StatusCard
              color={colors.success}
              icon="checkmark-done-outline"
              label="À jour"
              softColor={colors.successSoft}
              value="0"
            />
            <StatusCard
              color={colors.primary}
              icon="folder-open-outline"
              label="Total"
              softColor={colors.primarySoft}
              value="0"
            />
          </View>

          <SectionTitle
            action="Voir tout"
            icon="construct-outline"
            onPress={() => navigation.navigate('MaintenanceList')}
            title="Informations d’entretien"
          />
          <View style={styles.sectionCard}>
            <MaintenanceRow
              icon="timer-outline"
              label="Prochain entretien"
              value="Aucun entretien planifié"
            />
            <View style={styles.rowDivider} />
            <MaintenanceRow
              icon="checkmark-circle-outline"
              label="Dernier entretien"
              value="Aucun entretien enregistré"
            />
          </View>

          <SectionTitle
            action="Voir tout"
            icon="cash-outline"
            onPress={() => navigation.navigate('ExpensesList')}
            title="Résumé des dépenses"
          />
          <View style={[styles.sectionCard, styles.expenseCard]}>
            <View style={styles.rowIcon}>
              <Ionicons color="#5874A3" name="wallet-outline" size={21} />
            </View>
            <View style={styles.rowCopy}>
              <Text style={styles.detailLabel}>Total dépenses</Text>
              <Text style={styles.expenseValue}>0,00 MAD</Text>
            </View>
            <View style={styles.periodPill}>
              <Text style={styles.periodText}>Cette année</Text>
              <Ionicons color={colors.text} name="chevron-down" size={18} />
            </View>
          </View>
        </View>
      </ScrollView>

      <DetailsTabBar
        onAdd={() => navigation.navigate('ChooseVehicleType')}
        onDashboard={() => navigation.navigate('MainTabs', { screen: 'Dashboard' })}
        onDocuments={() => navigation.navigate('MainTabs', { screen: 'Documents' })}
        onProfile={() => navigation.navigate('MainTabs', { screen: 'Profile' })}
        onVehicles={() => navigation.navigate('MainTabs', { screen: 'Vehicles' })}
      />

      <Modal
        animationType="fade"
        onRequestClose={() => setActionsVisible(false)}
        transparent
        visible={actionsVisible}
      >
        <Pressable
          accessibilityLabel="Fermer le menu"
          onPress={() => setActionsVisible(false)}
          style={[
            styles.actionsBackdrop,
            deleteConfirmationVisible && styles.confirmationBackdrop,
          ]}
        >
          <Pressable
            onPress={() => undefined}
            style={[
              styles.actionsCard,
              deleteConfirmationVisible && styles.confirmationCard,
            ]}
          >
            {!deleteConfirmationVisible ? <View style={styles.actionsHandle} /> : null}
            {deleteConfirmationVisible ? (
              <>
                <View style={styles.deleteWarningIcon}>
                  <Ionicons color={colors.danger} name="trash-outline" size={28} />
                </View>
                <Text style={styles.actionsTitle}>Supprimer le véhicule</Text>
                <Text style={styles.actionsDescription}>
                  Êtes-vous sûr de vouloir supprimer{'\n'}
                  <Text style={styles.confirmationVehicleName}>
                    {vehicle.brand} {vehicle.model}
                  </Text>
                  {' ?\n'}Cette action est irréversible.
                </Text>
                <View style={styles.confirmationActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setDeleteConfirmationVisible(false)}
                    style={({ pressed }) => [
                      styles.cancelActionButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.cancelActionText}>Annuler</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      deleteVehicle(vehicle.id);
                      setActionsVisible(false);
                      navigation.navigate('MainTabs', { screen: 'Vehicles' });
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
              </>
            ) : (
              <>
                <Text style={styles.actionsTitle}>Que souhaitez-vous faire ?</Text>
                <Text style={styles.actionsDescription}>
                  Choisissez une action pour {vehicle.brand} {vehicle.model}.
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setActionsVisible(false);
                    navigation.navigate('EditVehicle', { vehicleId: vehicle.id });
                  }}
                  style={({ pressed }) => [
                    styles.actionOption,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.editActionIcon}>
                    <Ionicons color={colors.primary} name="create-outline" size={23} />
                  </View>
                  <View style={styles.actionOptionCopy}>
                    <Text style={styles.actionOptionTitle}>Modifier le véhicule</Text>
                    <Text style={styles.actionOptionText}>
                      Mettre à jour ses informations
                    </Text>
                  </View>
                  <Ionicons color="#5874A3" name="chevron-forward" size={21} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setDeleteConfirmationVisible(true)}
                  style={({ pressed }) => [
                    styles.actionOption,
                    styles.deleteActionOption,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.deleteActionIcon}>
                    <Ionicons color={colors.danger} name="trash-outline" size={23} />
                  </View>
                  <View style={styles.actionOptionCopy}>
                    <Text style={styles.deleteActionTitle}>Supprimer le véhicule</Text>
                    <Text style={styles.actionOptionText}>
                      Retirer ce véhicule de votre liste
                    </Text>
                  </View>
                  <Ionicons color={colors.danger} name="chevron-forward" size={21} />
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

function VehicleHero({ vehicle }: { vehicle: Vehicle }) {
  const source = vehicle.imageUri
    ? { uri: vehicle.imageUri }
    : vehicleImages[vehicle.type];

  return (
    <View style={styles.hero}>
      <View style={styles.heroImageWrap}>
        <Image
          accessibilityLabel={`${vehicle.brand} ${vehicle.model}`}
          resizeMode={vehicle.imageUri ? 'cover' : 'contain'}
          source={source}
          style={styles.heroImage}
        />
      </View>
      <View style={styles.heroCopy}>
        <Text numberOfLines={2} style={styles.vehicleName}>
          {vehicle.brand} {vehicle.model}
        </Text>
        <View style={styles.plate}>
          <View style={styles.plateCountry}>
            <Text style={styles.plateStar}>✦</Text>
            <Text style={styles.plateCountryText}>MA</Text>
          </View>
          <Text numberOfLines={1} style={styles.plateNumber}>
            {vehicle.registration}
          </Text>
        </View>
        <View style={styles.activePill}>
          <View style={styles.activeDot} />
          <Text style={styles.activeText}>Actif</Text>
        </View>
      </View>
    </View>
  );
}

function SectionTitle({
  action,
  icon,
  onPress,
  title,
}: {
  action?: string;
  icon: IoniconName;
  onPress?: () => void;
  title: string;
}) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionTitleIcon}>
        <Ionicons color={colors.primary} name={icon} size={22} />
      </View>
      <Text numberOfLines={1} style={styles.sectionTitle}>
        {title}
      </Text>
      {action && onPress ? (
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={({ pressed }) => [
            styles.sectionAction,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.sectionActionText}>{action}</Text>
          <Ionicons color="#496795" name="chevron-forward" size={20} />
        </Pressable>
      ) : null}
    </View>
  );
}

function InfoCell({
  icon,
  label,
  last = false,
  right = false,
  value,
}: {
  icon: IoniconName;
  label: string;
  last?: boolean;
  right?: boolean;
  value: string;
}) {
  return (
    <View
      style={[
        styles.infoCell,
        right && styles.infoCellRight,
        last && styles.infoCellLast,
      ]}
    >
      <Ionicons color={right ? '#5874A3' : colors.primary} name={icon} size={22} />
      <View style={styles.infoCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text numberOfLines={1} style={styles.infoValue}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  trailingIcon,
  value,
}: {
  icon: IoniconName;
  label: string;
  trailingIcon?: IoniconName;
  value: string;
}) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.rowIcon}>
        <Ionicons color="#5874A3" name={icon} size={23} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text numberOfLines={1} style={styles.detailValue}>
          {value}
        </Text>
      </View>
      {trailingIcon ? (
        <View style={styles.copyButton}>
          <Ionicons color={colors.primary} name={trailingIcon} size={21} />
        </View>
      ) : null}
    </View>
  );
}

function StatusCard({
  color,
  icon,
  label,
  softColor,
  value,
}: {
  color: string;
  icon: IoniconName;
  label: string;
  softColor: string;
  value: string;
}) {
  return (
    <View style={[styles.statusCard, { backgroundColor: softColor }]}>
      <View style={[styles.statusIcon, { backgroundColor: `${color}12` }]}>
        <Ionicons color={color} name={icon} size={24} />
      </View>
      <Text style={styles.statusValue}>{value}</Text>
      <Text numberOfLines={2} style={[styles.statusLabel, { color }]}>
        {label}
      </Text>
    </View>
  );
}

function MaintenanceRow({
  icon,
  label,
  value,
}: {
  icon: IoniconName;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.maintenanceRow}>
      <View style={styles.rowIcon}>
        <Ionicons color="#5874A3" name={icon} size={21} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.maintenanceLabel}>{label}</Text>
        <Text style={styles.maintenanceValue}>{value}</Text>
      </View>
      <Ionicons color="#5874A3" name="chevron-forward" size={21} />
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
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}
    >
      <Ionicons color={colors.text} name={icon} size={26} />
    </Pressable>
  );
}

function DetailsTabBar({
  onAdd,
  onDashboard,
  onDocuments,
  onProfile,
  onVehicles,
}: {
  onAdd: () => void;
  onDashboard: () => void;
  onDocuments: () => void;
  onProfile: () => void;
  onVehicles: () => void;
}) {
  return (
    <View style={styles.tabBar}>
      <TabItem icon="home-outline" label="Accueil" onPress={onDashboard} />
      <TabItem
        active
        icon="car-sport"
        label="Véhicules"
        onPress={onVehicles}
      />
      <Pressable
        accessibilityLabel="Ajouter"
        accessibilityRole="button"
        onPress={onAdd}
        style={({ pressed }) => [
          styles.addTabItem,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.addButton}>
          <Ionicons color={colors.white} name="add" size={37} />
        </View>
        <Text style={styles.addLabel}>Ajouter</Text>
      </Pressable>
      <TabItem
        icon="document-text-outline"
        label="Documents"
        onPress={onDocuments}
      />
      <TabItem icon="person-outline" label="Profil" onPress={onProfile} />
    </View>
  );
}

function TabItem({
  active = false,
  icon,
  label,
  onPress,
}: {
  active?: boolean;
  icon: IoniconName;
  label: string;
  onPress: () => void;
}) {
  const color = active ? colors.primary : '#8799B7';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
    >
      <Ionicons color={color} name={icon} size={24} />
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

function getVehicleIcon(type: VehicleType): IoniconName {
  if (type === 'Moto') return 'bicycle-outline';
  if (type === 'Camion') return 'bus-outline';
  return 'car-sport-outline';
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.white,
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.mdSm,
  },
  headerButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#EDF2FA',
    borderRadius: radii.md,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
    ...shadows.soft,
  },
  headerTitle: {
    color: colors.text,
    flex: 1,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.lg,
  },
  content: {
    alignSelf: 'center',
    maxWidth: 760,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
    minHeight: 190,
    paddingVertical: spacing.sm,
  },
  heroImageWrap: {
    alignItems: 'center',
    aspectRatio: 1.12,
    backgroundColor: '#F0F5FF',
    borderRadius: radii.round,
    justifyContent: 'center',
    maxWidth: 270,
    overflow: 'hidden',
    width: '48%',
  },
  heroImage: {
    height: '100%',
    width: '100%',
  },
  heroCopy: {
    alignItems: 'flex-start',
    flex: 1,
    gap: spacing.mdSm,
  },
  vehicleName: {
    color: '#0B2B5A',
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
    lineHeight: typography.lineHeights.title,
  },
  plate: {
    alignItems: 'stretch',
    backgroundColor: colors.white,
    borderColor: '#CCDAF2',
    borderRadius: radii.xs,
    borderWidth: 1.5,
    flexDirection: 'row',
    maxWidth: '100%',
    minHeight: 48,
    overflow: 'hidden',
  },
  plateCountry: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  plateStar: {
    color: colors.warning,
    fontSize: 12,
    lineHeight: 12,
  },
  plateCountryText: {
    color: colors.white,
    fontSize: 11,
    fontWeight: typography.weights.bold,
  },
  plateNumber: {
    alignSelf: 'center',
    color: '#102D61',
    flexShrink: 1,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
    paddingHorizontal: spacing.mdSm,
  },
  activePill: {
    alignItems: 'center',
    backgroundColor: colors.successSoft,
    borderRadius: radii.xs,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.sm,
  },
  activeDot: {
    backgroundColor: colors.success,
    borderRadius: radii.round,
    height: 12,
    width: 12,
  },
  activeText: {
    color: colors.success,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginBottom: spacing.mdSm,
    marginTop: spacing.md,
    minHeight: 44,
  },
  sectionTitleIcon: {
    alignItems: 'center',
    backgroundColor: '#F2F6FF',
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  sectionTitle: {
    color: '#0B2B5A',
    flex: 1,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.bold,
  },
  sectionAction: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
  },
  sectionActionText: {
    color: '#496795',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  generalCard: {
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    ...shadows.soft,
  },
  infoCell: {
    alignItems: 'center',
    borderBottomColor: '#E9EEF7',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 76,
    paddingHorizontal: spacing.sm,
    width: '100%',
  },
  infoCellRight: {
    borderLeftWidth: 0,
  },
  infoCellLast: {
    borderBottomWidth: 0,
  },
  infoCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  infoLabel: {
    color: '#5874A3',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  infoValue: {
    color: '#102D61',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  detailRow: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.mdSm,
    minHeight: 70,
    padding: spacing.mdSm,
    ...shadows.soft,
  },
  rowIcon: {
    alignItems: 'center',
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  rowCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  detailLabel: {
    color: '#5874A3',
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  detailValue: {
    color: '#102D61',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  copyButton: {
    alignItems: 'center',
    backgroundColor: '#F3F7FF',
    borderRadius: radii.round,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  statusGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusCard: {
    alignItems: 'center',
    borderColor: 'rgba(22, 119, 255, 0.08)',
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    minHeight: 132,
    minWidth: 0,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  statusIcon: {
    alignItems: 'center',
    borderRadius: radii.round,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  statusValue: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    marginTop: spacing.xs,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  sectionCard: {
    backgroundColor: colors.white,
    borderColor: '#E3EAF6',
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.mdSm,
    ...shadows.soft,
  },
  maintenanceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 72,
  },
  maintenanceLabel: {
    color: '#102D61',
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  maintenanceValue: {
    color: '#5874A3',
    fontSize: typography.sizes.small,
  },
  rowDivider: {
    backgroundColor: '#E9EEF7',
    height: 1,
    marginLeft: 46,
  },
  expenseCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 78,
    padding: spacing.mdSm,
  },
  expenseValue: {
    color: '#102D61',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  periodPill: {
    alignItems: 'center',
    backgroundColor: '#F7F9FD',
    borderColor: '#E8EEF8',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.mdSm,
    paddingVertical: spacing.mdSm,
  },
  periodText: {
    color: colors.text,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.semibold,
  },
  tabBar: {
    alignItems: 'flex-end',
    backgroundColor: colors.white,
    borderTopColor: '#EEF2F7',
    borderTopWidth: 1,
    flexDirection: 'row',
    height: 78,
    paddingBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
    ...shadows.soft,
  },
  tabItem: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    minWidth: 0,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    color: '#8799B7',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  tabLabelActive: {
    color: colors.primary,
  },
  addTabItem: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    justifyContent: 'flex-end',
    minWidth: 0,
    paddingBottom: spacing.sm,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#E5EEFF',
    borderRadius: radii.round,
    borderWidth: 5,
    height: 62,
    justifyContent: 'center',
    marginTop: -22,
    width: 62,
    ...shadows.floating,
  },
  addLabel: {
    color: '#8799B7',
    fontSize: 10,
    fontWeight: typography.weights.semibold,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 80,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: 80,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
  },
  emptyText: {
    color: colors.textMuted,
    fontSize: typography.sizes.body,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.md,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  actionsBackdrop: {
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: 'flex-end',
  },
  actionsCard: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    gap: spacing.mdSm,
    maxWidth: 760,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.mdLg,
    paddingTop: spacing.mdSm,
    width: '100%',
  },
  confirmationBackdrop: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.mdLg,
  },
  confirmationCard: {
    borderRadius: radii.lg,
    maxWidth: 560,
    padding: spacing.lg,
  },
  actionsHandle: {
    alignSelf: 'center',
    backgroundColor: '#D7E0EC',
    borderRadius: radii.round,
    height: 5,
    marginBottom: spacing.sm,
    width: 52,
  },
  actionsTitle: {
    color: colors.text,
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  actionsDescription: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  confirmationVehicleName: {
    color: colors.text,
    fontWeight: typography.weights.bold,
  },
  actionOption: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#DDE6F4',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.mdSm,
    minHeight: 74,
    padding: spacing.mdSm,
  },
  deleteActionOption: {
    borderColor: '#F5D5D7',
  },
  editActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  deleteActionIcon: {
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  actionOptionCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  actionOptionTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  deleteActionTitle: {
    color: colors.danger,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  actionOptionText: {
    color: colors.textMuted,
    fontSize: typography.sizes.caption,
  },
  deleteWarningIcon: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radii.round,
    height: 64,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 64,
  },
  confirmDeleteButton: {
    alignItems: 'center',
    backgroundColor: colors.danger,
    borderRadius: radii.md,
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 52,
    justifyContent: 'center',
  },
  confirmDeleteText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  cancelActionButton: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    minHeight: 52,
    justifyContent: 'center',
  },
  cancelActionText: {
    color: colors.primary,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.semibold,
  },
  confirmationActions: {
    flexDirection: 'row',
    gap: spacing.mdSm,
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.72,
  },
});
