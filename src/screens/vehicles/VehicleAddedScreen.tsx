import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton, Screen } from '@/components';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'VehicleAdded'>;

export function VehicleAddedScreen({ navigation, route }: Props) {
  return (
    <Screen hasTabBar={false}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark" size={64} color={colors.white} />
        </View>
        <Text style={styles.title}>Félicitations !</Text>
        <Text style={styles.description}>
          Le véhicule a été ajouté avec succès à votre flotte.
        </Text>

        <View style={styles.actions}>
          <AppButton
            title="Voir les détails du véhicule"
            onPress={() =>
              navigation.replace('VehicleDetails', {
                vehicleId: route.params.vehicleId,
              })
            }
          />
          <AppButton
            title="Retour au tableau de bord"
            variant="outline"
            onPress={() => navigation.replace('MainTabs', { screen: 'Dashboard' })}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    color: colors.text,
    fontSize: typography.sizes.titleL,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  description: {
    color: colors.textSecondary,
    fontSize: typography.sizes.body,
    textAlign: 'center',
    marginBottom: spacing.xxl,
    lineHeight: 24,
  },
  actions: {
    width: '100%',
    gap: spacing.md,
    marginTop: 'auto',
    paddingBottom: spacing.xxl,
  },
});
