import { DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { Onboarding1Screen } from '@/screens/auth/Onboarding1Screen';
import { Onboarding2Screen } from '@/screens/auth/Onboarding2Screen';
import { Onboarding3Screen } from '@/screens/auth/Onboarding3Screen';
import { SplashScreen } from '@/screens/auth/SplashScreen';
import { DashboardEmptyScreen } from '@/screens/dashboard/DashboardEmptyScreen';
import { SearchScreen } from '@/screens/dashboard/SearchScreen';
import { AddDocumentScreen } from '@/screens/documents/AddDocumentScreen';
import { ViewDocumentScreen } from '@/screens/documents/ViewDocumentScreen';
import { AddExpenseScreen } from '@/screens/expenses/AddExpenseScreen';
import { ExpensesListScreen } from '@/screens/expenses/ExpensesListScreen';
import { AddMaintenanceScreen } from '@/screens/maintenance/AddMaintenanceScreen';
import { MaintenanceListScreen } from '@/screens/maintenance/MaintenanceListScreen';
import { NotificationPermissionScreen } from '@/screens/notifications/NotificationPermissionScreen';
import { NotificationsListScreen } from '@/screens/notifications/NotificationsListScreen';
import { CameraGalleryPermissionScreen } from '@/screens/permissions/CameraGalleryPermissionScreen';
import { SettingsScreen } from '@/screens/profile/SettingsScreen';
import { AddVehicleScreen } from '@/screens/vehicles/AddVehicleScreen';
import { ChooseVehicleTypeScreen } from '@/screens/vehicles/ChooseVehicleTypeScreen';
import { EditVehicleScreen } from '@/screens/vehicles/EditVehicleScreen';
import { VehicleDetailsScreen } from '@/screens/vehicles/VehicleDetailsScreen';
import { VehicleEmptyScreen } from '@/screens/vehicles/VehicleEmptyScreen';
import { colors, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

import { BottomTabs } from './BottomTabs';

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    border: colors.border,
    card: colors.surface,
    primary: colors.primary,
    text: colors.text,
  },
};

export function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          contentStyle: { backgroundColor: colors.background },
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontSize: typography.sizes.subtitle,
            fontWeight: typography.weights.semibold,
          },
        }}
      >
        <Stack.Group screenOptions={{ headerShown: false }}>
          <Stack.Screen component={SplashScreen} name="Splash" />
          <Stack.Screen component={Onboarding1Screen} name="Onboarding1" />
          <Stack.Screen component={Onboarding2Screen} name="Onboarding2" />
          <Stack.Screen component={Onboarding3Screen} name="Onboarding3" />
          <Stack.Screen
            component={NotificationPermissionScreen}
            name="NotificationPermission"
          />
          <Stack.Screen
            component={CameraGalleryPermissionScreen}
            name="CameraGalleryPermission"
          />
          <Stack.Screen component={BottomTabs} name="MainTabs" />
        </Stack.Group>

        <Stack.Screen
          component={DashboardEmptyScreen}
          name="DashboardEmpty"
          options={{ headerShown: false }}
        />
        <Stack.Screen component={SearchScreen} name="Search" options={{ title: 'Recherche' }} />
        <Stack.Screen
          component={VehicleEmptyScreen}
          name="VehicleEmpty"
          options={{ title: 'Véhicules' }}
        />
        <Stack.Screen
          component={ChooseVehicleTypeScreen}
          name="ChooseVehicleType"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={AddVehicleScreen}
          name="AddVehicle"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          component={VehicleDetailsScreen}
          name="VehicleDetails"
          options={{ title: 'Détails du véhicule' }}
        />
        <Stack.Screen
          component={EditVehicleScreen}
          name="EditVehicle"
          options={{ title: 'Modifier le véhicule' }}
        />
        <Stack.Screen
          component={AddDocumentScreen}
          name="AddDocument"
          options={{ title: 'Ajouter un document' }}
        />
        <Stack.Screen
          component={ViewDocumentScreen}
          name="ViewDocument"
          options={{ title: 'Document' }}
        />
        <Stack.Screen
          component={AddMaintenanceScreen}
          name="AddMaintenance"
          options={{ title: 'Ajouter un entretien' }}
        />
        <Stack.Screen
          component={MaintenanceListScreen}
          name="MaintenanceList"
          options={{ title: 'Entretiens' }}
        />
        <Stack.Screen
          component={ExpensesListScreen}
          name="ExpensesList"
          options={{ title: 'Dépenses' }}
        />
        <Stack.Screen
          component={AddExpenseScreen}
          name="AddExpense"
          options={{ title: 'Ajouter une dépense' }}
        />
        <Stack.Screen
          component={NotificationsListScreen}
          name="NotificationsList"
          options={{ title: 'Notifications' }}
        />
        <Stack.Screen component={SettingsScreen} name="Settings" options={{ title: 'Paramètres' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
