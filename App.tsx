import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DocumentProvider } from '@/context/DocumentContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { VehicleProvider } from '@/context/VehicleContext';
import { AppNavigator } from '@/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <VehicleProvider>
        <DocumentProvider>
          <NotificationProvider>
            <AppNavigator />
          </NotificationProvider>
        </DocumentProvider>
      </VehicleProvider>
    </SafeAreaProvider>
  );
}
