import type { NavigatorScreenParams } from '@react-navigation/native';

export type BottomTabParamList = {
  Dashboard: undefined;
  Vehicles: undefined;
  Documents: undefined;
  Maintenance: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  NotificationPermission: undefined;
  CameraGalleryPermission: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  DashboardEmpty: undefined;
  Search: undefined;
  VehicleEmpty: undefined;
  ChooseVehicleType: undefined;
  AddVehicle: undefined;
  VehicleDetails: { vehicleId?: string } | undefined;
  EditVehicle: { vehicleId?: string } | undefined;
  AddDocument: undefined;
  ViewDocument: { documentId?: string } | undefined;
  AddMaintenance: undefined;
  ExpensesList: undefined;
  AddExpense: undefined;
  NotificationsList: undefined;
  Settings: undefined;
};

/**
 * Reserved for the future cloud-sync and web authentication flow.
 * These routes are intentionally not registered in the MVP navigator.
 */
export type FutureAuthStackParamList = {
  Login: undefined;
  Register: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
};
