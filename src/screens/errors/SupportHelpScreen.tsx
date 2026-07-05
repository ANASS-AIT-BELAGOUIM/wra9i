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

import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'SupportHelp'>;
type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

export function SupportHelpScreen({ navigation }: Props) {
  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Retour"
          accessibilityRole="button"
          onPress={() => navigation.goBack()}
          style={({ pressed }) => [
            styles.headerButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons color={colors.text} name="arrow-back" size={27} />
        </Pressable>
        <Text style={styles.headerTitle}>Centre d’aide</Text>
        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons color="#6B3FEB" name="information-circle-outline" size={52} />
            </View>
            <Text style={styles.heroTitle}>Une erreur s’est produite ?</Text>
            <Text style={styles.heroText}>
              Voici les vérifications à faire avant de réessayer votre action.
            </Text>
          </View>

          <HelpSection
            icon="server-outline"
            text="Le serveur peut être temporairement indisponible ou occupé. Dans ce cas, vos données restent enregistrées sur votre appareil."
            title="Pourquoi cette erreur ?"
          />

          <View style={styles.stepsCard}>
            <Text style={styles.cardTitle}>Que pouvez-vous faire ?</Text>
            <HelpStep
              index={1}
              text="Vérifiez que votre connexion internet est active."
            />
            <View style={styles.divider} />
            <HelpStep
              index={2}
              text="Attendez quelques instants, puis appuyez sur Réessayer."
            />
            <View style={styles.divider} />
            <HelpStep
              index={3}
              text="Si le problème continue, fermez puis relancez l’application."
            />
          </View>

          <HelpSection
            icon="shield-checkmark-outline"
            text="Une erreur du serveur ne supprime pas automatiquement vos véhicules ou vos informations déjà enregistrées."
            title="Vos données sont protégées"
          />

          <View style={styles.contactCard}>
            <View style={styles.contactIcon}>
              <Ionicons color={colors.primary} name="chatbubble-ellipses-outline" size={28} />
            </View>
            <View style={styles.contactCopy}>
              <Text style={styles.contactTitle}>Le problème persiste ?</Text>
              <Text style={styles.contactText}>
                Notez l’action effectuée et l’heure de l’erreur. Ces informations
                aideront le support à identifier le problème.
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.white} name="refresh-outline" size={22} />
            <Text style={styles.primaryButtonText}>Retourner et réessayer</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              navigation.replace('MainTabs', { screen: 'Dashboard' })
            }
            style={({ pressed }) => [
              styles.homeButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons color={colors.primary} name="home-outline" size={22} />
            <Text style={styles.homeButtonText}>Retour à l’accueil</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function HelpSection({
  icon,
  text,
  title,
}: {
  icon: IoniconName;
  text: string;
  title: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoIcon}>
        <Ionicons color="#6B3FEB" name={icon} size={27} />
      </View>
      <View style={styles.infoCopy}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardText}>{text}</Text>
      </View>
    </View>
  );
}

function HelpStep({ index, text }: { index: number; text: string }) {
  return (
    <View style={styles.step}>
      <View style={styles.stepNumber}>
        <Text style={styles.stepNumberText}>{index}</Text>
      </View>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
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
    borderColor: '#E8EEF8',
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
  headerPlaceholder: {
    width: 48,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  content: {
    alignSelf: 'center',
    gap: spacing.md,
    maxWidth: 680,
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  hero: {
    alignItems: 'center',
    backgroundColor: '#F7F4FF',
    borderRadius: radii.lg,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  heroIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 82,
    justifyContent: 'center',
    width: 82,
    ...shadows.soft,
  },
  heroTitle: {
    color: '#171B69',
    fontSize: typography.sizes.heading,
    fontWeight: typography.weights.bold,
    textAlign: 'center',
  },
  heroText: {
    color: '#66639A',
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    textAlign: 'center',
  },
  infoCard: {
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderColor: '#E6E0F7',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  infoIcon: {
    alignItems: 'center',
    backgroundColor: '#F0EAFF',
    borderRadius: radii.round,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  infoCopy: {
    flex: 1,
    gap: spacing.sm,
  },
  cardTitle: {
    color: '#262071',
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  cardText: {
    color: '#66639A',
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  stepsCard: {
    backgroundColor: colors.white,
    borderColor: '#E6E0F7',
    borderRadius: radii.md,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
    ...shadows.soft,
  },
  step: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.mdSm,
  },
  stepNumber: {
    alignItems: 'center',
    backgroundColor: '#6B3FEB',
    borderRadius: radii.round,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  stepNumberText: {
    color: colors.white,
    fontSize: typography.sizes.small,
    fontWeight: typography.weights.bold,
  },
  stepText: {
    color: '#505780',
    flex: 1,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  divider: {
    backgroundColor: '#EAE5F6',
    height: 1,
    marginLeft: 44,
  },
  contactCard: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
  },
  contactIcon: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radii.round,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  contactCopy: {
    flex: 1,
    gap: spacing.xs,
  },
  contactTitle: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  contactText: {
    color: colors.textMuted,
    fontSize: typography.sizes.small,
    lineHeight: typography.lineHeights.small,
  },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: '#5A23E8',
    borderRadius: radii.sm,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    marginTop: spacing.sm,
    minHeight: 56,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  homeButton: {
    alignItems: 'center',
    borderColor: colors.primary,
    borderRadius: radii.sm,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    minHeight: 56,
  },
  homeButtonText: {
    color: colors.primary,
    fontSize: typography.sizes.button,
    fontWeight: typography.weights.semibold,
  },
  pressed: {
    opacity: 0.72,
  },
});
