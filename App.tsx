import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppDataProvider } from '@/context/AppDataContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { AppNavigator } from '@/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppDataProvider>
        <NotificationProvider>
          <AppNavigator />
        </NotificationProvider>
      </AppDataProvider>
    </SafeAreaProvider>
  );
}
