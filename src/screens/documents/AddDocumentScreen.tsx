import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Alert, Platform, ScrollView, StyleSheet } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useAppData } from '@/context/AppDataContext';
import { spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

import { DocumentForm } from './DocumentForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddDocument'>;

export function AddDocumentScreen({ navigation, route }: Props) {
  const { settings, updateSettings, vehicles } = useAppData();

  useEffect(() => {
    if (vehicles.length === 0) {
      navigation.replace('ChooseVehicleType');
    }
  }, [vehicles.length, navigation]);

  const handleRequestPermission = async () => {
    try {
      if (Platform.OS === 'web') {
        if (typeof Notification !== 'undefined') {
          const perm = await Notification.requestPermission();
          const isGranted = perm === 'granted';
          await updateSettings({
            notificationPermission: isGranted ? 'granted' : 'denied',
            notificationsEnabled: isGranted,
          });
        }
        return;
      }
      const current = await Notifications.getPermissionsAsync();
      const result = current.granted
        ? current
        : await Notifications.requestPermissionsAsync();
      const isGranted = result.granted;
      await updateSettings({
        notificationPermission: isGranted ? 'granted' : result.canAskAgain ? 'denied' : 'blocked',
        notificationsEnabled: isGranted,
      });
      if (!isGranted) {
        Alert.alert(
          'Notifications désactivées',
          'Veuillez autoriser les notifications pour ajouter un document.',
        );
      }
    } catch {
      Alert.alert('Erreur', 'Impossible de demander l’autorisation.');
    }
  };

  if (vehicles.length === 0) {
    return null;
  }

  // Block document creation if notifications permission is not granted
  if (settings.notificationPermission !== 'granted') {
    return (
      <Screen>
        <AppHeader
          onBack={() => navigation.goBack()}
          title="Ajouter un document"
          align="center"
        />
        <StateView
          actionLabel="Autoriser les notifications"
          description="Pour ajouter un document et recevoir les rappels d'échéance à temps, vous devez obligatoirement autoriser les notifications."
          icon="notifications-off-outline"
          onAction={() => void handleRequestPermission()}
          title="Notifications obligatoires"
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Ajouter un document"
        align="center"
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <DocumentForm
          initialVehicleId={route.params?.vehicleId}
          onCancel={() => navigation.goBack()}
          onPermissionRequired={() => navigation.navigate('CameraGalleryPermission', { returnToForm: true })}
          onSubmit={async (values) => {
            navigation.navigate('UploadPdf', { documentValues: values });
          }}
          vehicles={vehicles}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: 60,
  },
});
