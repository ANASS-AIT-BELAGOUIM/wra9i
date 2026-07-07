import {
  DefaultTheme,
  NavigationContainer,
  createNavigationContainerRef,
  type LinkingOptions,
  type Theme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

import { CameraGalleryPermissionScreen } from '@/screens/auth/CameraGalleryPermissionScreen';
import { LoginScreen } from '@/screens/auth/LoginScreen';
import { Onboarding1Screen } from '@/screens/auth/Onboarding1Screen';
import { Onboarding2Screen } from '@/screens/auth/Onboarding2Screen';
import { Onboarding3Screen } from '@/screens/auth/Onboarding3Screen';
import { RegisterScreen } from '@/screens/auth/RegisterScreen';
import { SplashScreen } from '@/screens/auth/SplashScreen';
import { AddDocumentScreen } from '@/screens/documents/AddDocumentScreen';
import { UploadPdfScreen } from '@/screens/documents/UploadPdfScreen';
import { DocumentAddedScreen } from '@/screens/documents/DocumentAddedScreen';
import { DocumentsListScreen } from '@/screens/documents/DocumentsListScreen';
import { EditDocumentScreen } from '@/screens/documents/EditDocumentScreen';
import { ViewDocumentScreen } from '@/screens/documents/ViewDocumentScreen';
import { NotFoundScreen } from '@/screens/errors/NotFoundScreen';
import { AddExpenseScreen } from '@/screens/expenses/AddExpenseScreen';
import { EditExpenseScreen } from '@/screens/expenses/EditExpenseScreen';
import { ExpenseAddedScreen } from '@/screens/expenses/ExpenseAddedScreen';
import { ExpenseDetailsScreen } from '@/screens/expenses/ExpenseDetailsScreen';
import { ExpensesListScreen } from '@/screens/expenses/ExpensesListScreen';
import { AddMaintenanceScreen } from '@/screens/maintenance/AddMaintenanceScreen';
import { EditMaintenanceScreen } from '@/screens/maintenance/EditMaintenanceScreen';
import { MaintenanceAddedScreen } from '@/screens/maintenance/MaintenanceAddedScreen';
import { MaintenanceDetailsScreen } from '@/screens/maintenance/MaintenanceDetailsScreen';
import { MaintenanceListScreen } from '@/screens/maintenance/MaintenanceListScreen';
import { MaintenanceReminderScreen } from '@/screens/maintenance/MaintenanceReminderScreen';
import { NotificationDetailsScreen } from '@/screens/notifications/NotificationDetailsScreen';
import { NotificationPermissionScreen } from '@/screens/notifications/NotificationPermissionScreen';
import { AboutScreen } from '@/screens/profile/AboutScreen';
import { ContactScreen } from '@/screens/profile/ContactScreen';
import { EditProfileScreen } from '@/screens/profile/EditProfileScreen';
import { HelpFAQScreen } from '@/screens/profile/HelpFAQScreen';
import { SettingsScreen } from '@/screens/profile/SettingsScreen';
import { AddVehicleScreen } from '@/screens/vehicles/AddVehicleScreen';
import { ChooseVehicleTypeScreen } from '@/screens/vehicles/ChooseVehicleTypeScreen';
import { EditVehicleScreen } from '@/screens/vehicles/EditVehicleScreen';
import { VehicleAddedScreen } from '@/screens/vehicles/VehicleAddedScreen';
import { VehicleDetailsScreen } from '@/screens/vehicles/VehicleDetailsScreen';
import { colors } from '@/theme';
import type { RootStackParamList } from '@/types';

import { BottomTabs } from './BottomTabs';

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationRef = createNavigationContainerRef<RootStackParamList>();
let pendingNotificationData: unknown;

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const theme: Theme = {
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

const linking: LinkingOptions<RootStackParamList> = {
  config: {
    screens: {
      NotFound: '*',
    },
  },
  prefixes: [],
};

export function AppNavigator() {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => openNotificationData(response.notification.request.content.data),
    );
    void Notifications.getLastNotificationResponseAsync().then((response) => {
      if (response) {
        openNotificationData(response.notification.request.content.data);
        void Notifications.clearLastNotificationResponseAsync();
      }
    });
    return () => subscription.remove();
  }, []);

  return (
    <NavigationContainer
      linking={linking}
      onReady={flushPendingNotification}
      onStateChange={flushPendingNotification}
      ref={navigationRef}
      theme={theme}
    >
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: colors.background },
          headerShown: false,
        }}
      >
        <Stack.Screen component={SplashScreen} name="Splash" />
        <Stack.Screen component={Onboarding1Screen} name="Onboarding1" />
        <Stack.Screen component={Onboarding2Screen} name="Onboarding2" />
        <Stack.Screen component={Onboarding3Screen} name="Onboarding3" />
        <Stack.Screen component={LoginScreen} name="Login" />
        <Stack.Screen component={RegisterScreen} name="Register" />
        <Stack.Screen component={CameraGalleryPermissionScreen} name="CameraGalleryPermission" />
        <Stack.Screen
          component={NotificationPermissionScreen}
          name="NotificationPermission"
        />
        <Stack.Screen component={BottomTabs} name="MainTabs" />
        <Stack.Screen
          component={ChooseVehicleTypeScreen}
          name="ChooseVehicleType"
        />
        <Stack.Screen component={AddVehicleScreen} name="AddVehicle" />
        <Stack.Screen component={VehicleAddedScreen} name="VehicleAdded" />
        <Stack.Screen component={VehicleDetailsScreen} name="VehicleDetails" />
        <Stack.Screen component={EditVehicleScreen} name="EditVehicle" />
        <Stack.Screen component={DocumentsListScreen} name="DocumentsList" />
        <Stack.Screen component={AddDocumentScreen} name="AddDocument" />
        <Stack.Screen component={UploadPdfScreen} name="UploadPdf" />
        <Stack.Screen component={DocumentAddedScreen} name="DocumentAdded" />
        <Stack.Screen component={ViewDocumentScreen} name="ViewDocument" />
        <Stack.Screen component={EditDocumentScreen} name="EditDocument" />
        <Stack.Screen component={MaintenanceListScreen} name="MaintenanceList" />
        <Stack.Screen component={AddMaintenanceScreen} name="AddMaintenance" />
        <Stack.Screen component={EditMaintenanceScreen} name="EditMaintenance" />
        <Stack.Screen component={MaintenanceDetailsScreen} name="MaintenanceDetails" />
        <Stack.Screen component={MaintenanceAddedScreen} name="MaintenanceAdded" />
        <Stack.Screen component={MaintenanceReminderScreen} name="MaintenanceReminder" />
        <Stack.Screen component={ExpensesListScreen} name="ExpensesList" />
        <Stack.Screen component={AddExpenseScreen} name="AddExpense" />
        <Stack.Screen component={EditExpenseScreen} name="EditExpense" />
        <Stack.Screen component={ExpenseDetailsScreen} name="ExpenseDetails" />
        <Stack.Screen component={ExpenseAddedScreen} name="ExpenseAdded" />
        <Stack.Screen
          component={NotificationDetailsScreen}
          name="NotificationDetails"
        />
        <Stack.Screen component={EditProfileScreen} name="EditProfile" />
        <Stack.Screen component={SettingsScreen} name="Settings" />
        <Stack.Screen component={HelpFAQScreen} name="HelpFAQ" />
        <Stack.Screen component={ContactScreen} name="Contact" />
        <Stack.Screen component={AboutScreen} name="About" />
        <Stack.Screen component={NotFoundScreen} name="NotFound" />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function openNotificationData(data: unknown) {
  const routeName = navigationRef.getCurrentRoute()?.name;
  if (
    !navigationRef.isReady() ||
    routeName === 'Splash' ||
    routeName?.startsWith('Onboarding') ||
    routeName === 'NotificationPermission'
  ) {
    pendingNotificationData = data;
    return;
  }
  if (!isRecord(data)) return;
  const kind = data.kind;
  const relatedItemId = data.relatedItemId;
  const vehicleId = data.vehicleId;
  if (kind === 'document' && typeof relatedItemId === 'string') {
    navigationRef.navigate('ViewDocument', { documentId: relatedItemId });
  } else if (kind === 'maintenance' && typeof vehicleId === 'string') {
    navigationRef.navigate('MaintenanceList', { vehicleId });
  }
}

function flushPendingNotification() {
  if (!pendingNotificationData) return;
  const routeName = navigationRef.getCurrentRoute()?.name;
  if (
    !routeName ||
    routeName === 'Splash' ||
    routeName.startsWith('Onboarding') ||
    routeName === 'NotificationPermission'
  ) {
    return;
  }
  const data = pendingNotificationData;
  pendingNotificationData = undefined;
  openNotificationData(data);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
