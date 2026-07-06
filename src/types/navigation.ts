import type { NavigatorScreenParams } from '@react-navigation/native';

export type VehicleType = 'Voiture' | 'Taxi' | 'Camion' | 'Moto';

export type BottomTabParamList = {
  Dashboard: undefined;
  Vehicles: undefined;
  Add: undefined;
  Documents: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  NotificationPermission: undefined;
  CameraGalleryPermission: undefined;
  NoConnection: undefined;
  NotFound: undefined;
  ServerError: undefined;
  SupportHelp: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  DashboardEmpty: undefined;
  Search: undefined;
  VehicleEmpty: undefined;
  ChooseVehicleType: undefined;
  AddVehicle: { vehicleType: VehicleType };
  VehicleAdded: { vehicleId: string };
  VehicleDetails: { vehicleId?: string } | undefined;
  EditVehicle: { vehicleId?: string } | undefined;
  AddDocument: undefined;
  UploadPdf: {
    document: {
      expiryDate: string;
      issuer: string;
      number: string;
      title: string;
    };
  };
  DocumentAdded: { documentId: string };
  ViewDocument: { documentId?: string } | undefined;
  EditDocument: { documentId: string };
  AddMaintenance: undefined;
  MaintenanceList: undefined;
  ExpensesList: undefined;
  AddExpense: undefined;
  NotificationsList: undefined;
  NotificationDetails: { notificationId: string };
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
