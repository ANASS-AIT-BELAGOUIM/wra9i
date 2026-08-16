import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function navigateToAddDocument(
  navigation: any,
  vehicleId?: string,
) {
  if (Platform.OS === 'web') {
    navigation.navigate('AddDocument', vehicleId ? { vehicleId } : undefined);
    return;
  }

  try {
    const permission = await Notifications.getPermissionsAsync();
    if (permission.granted) {
      navigation.navigate('AddDocument', vehicleId ? { vehicleId } : undefined);
    } else {
      navigation.navigate('NotificationPermission', {
        redirectTo: 'AddDocument',
        vehicleId,
      });
    }
  } catch {
    navigation.navigate('AddDocument', vehicleId ? { vehicleId } : undefined);
  }
}
