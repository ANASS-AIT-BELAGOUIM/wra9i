import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard, AppHeader, Screen } from '@/components';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Contact'>;

const SUPPORT_EMAIL = 'support@wra9i.site';
const CONTACT_EMAIL = 'contact@wra9i.site';

export function ContactScreen({ navigation }: Props) {
  const sendEmail = async (email: string, subject: string) => {
    const url = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
    try {
      if (await Linking.canOpenURL(url)) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Contact', `Écrivez-nous directement à : ${email}`);
      }
    } catch {
      Alert.alert('Contact', `Écrivez-nous directement à : ${email}`);
    }
  };

  return (
    <Screen>
      <AppHeader
        align="center"
        onBack={() => navigation.goBack()}
        subtitle="Nous sommes à votre écoute"
        title="Contact"
      />
      
      <View style={styles.container}>
        {/* Support Card */}
        <AppCard style={styles.card} padding="large">
          <View style={styles.headerRow}>
            <View style={[styles.iconContainer, { backgroundColor: colors.secondarySoft }]}>
              <Ionicons color={colors.secondary} name="help-buoy-outline" size={24} />
            </View>
            <View style={styles.headerTexts}>
              <Text style={styles.cardTitle}>Support & Assistance</Text>
              <Text style={styles.cardSubtitle}>Pour toute aide technique ou problème</Text>
            </View>
          </View>

          <View style={styles.emailContainer}>
            <Text style={styles.emailLabel}>Adresse e-mail de support :</Text>
            <Text selectable style={styles.emailValue}>
              {SUPPORT_EMAIL}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => void sendEmail(SUPPORT_EMAIL, 'Besoin d’aide avec Wra9i')}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.white} name="mail" size={18} />
            <Text style={styles.actionButtonText}>Contacter le support</Text>
          </Pressable>
        </AppCard>

        {/* Contact Card */}
        <AppCard style={styles.card} padding="large">
          <View style={styles.headerRow}>
            <View style={[styles.iconContainer, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons color={colors.primary} name="chatbubbles-outline" size={24} />
            </View>
            <View style={styles.headerTexts}>
              <Text style={styles.cardTitle}>Contact Général</Text>
              <Text style={styles.cardSubtitle}>Pour vos demandes d’informations et échanges</Text>
            </View>
          </View>

          <View style={styles.emailContainer}>
            <Text style={styles.emailLabel}>Adresse e-mail de contact :</Text>
            <Text selectable style={styles.emailValue}>
              {CONTACT_EMAIL}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={() => void sendEmail(CONTACT_EMAIL, 'Demande de contact Wra9i')}
            style={({ pressed }) => [styles.actionButton, styles.contactButton, pressed && styles.pressed]}
          >
            <Ionicons color={colors.white} name="paper-plane" size={18} />
            <Text style={styles.actionButtonText}>Nous écrire</Text>
          </Pressable>
        </AppCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  card: {
    gap: spacing.md,
    borderRadius: radii.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: radii.round,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTexts: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    color: colors.text,
    fontSize: typography.sizes.title,
    fontWeight: typography.weights.bold,
  },
  cardSubtitle: {
    color: colors.textSecondary,
    fontSize: typography.sizes.small,
  },
  emailContainer: {
    backgroundColor: '#F8FAFC',
    padding: spacing.md,
    borderRadius: radii.sm,
    gap: 4,
  },
  emailLabel: {
    color: colors.textSecondary,
    fontSize: typography.sizes.caption,
  },
  emailValue: {
    color: colors.text,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  actionButton: {
    backgroundColor: colors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radii.round,
    ...shadows.soft,
  },
  contactButton: {
    backgroundColor: colors.primary,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: typography.sizes.body,
    fontWeight: typography.weights.bold,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
});
