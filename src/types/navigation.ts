import type { NavigatorScreenParams } from '@react-navigation/native';

import type { VehicleType } from './models';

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
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  NotFound: undefined;
  ChooseVehicleType: undefined;
  AddVehicle: { vehicleType: VehicleType };
  VehicleAdded: { vehicleId: string };
  VehicleDetails: { vehicleId: string };
  EditVehicle: { vehicleId: string };
  AddDocument: { vehicleId?: string } | undefined;
  DocumentsList: { vehicleId?: string } | undefined;
  UploadPdf: { documentValues: any, isEdit?: boolean, documentId?: string };
  DocumentAdded: { documentId: string };
  ViewDocument: { documentId: string };
  EditDocument: { documentId: string };
  MaintenanceList: { vehicleId?: string } | undefined;
  AddMaintenance: { vehicleId?: string } | undefined;
  EditMaintenance: { maintenanceId: string };
  MaintenanceDetails: { maintenanceId: string };
  MaintenanceAdded: { maintenanceId: string };
  MaintenanceReminder: { maintenanceId: string };
  ExpensesList: { vehicleId?: string } | undefined;
  AddExpense: { vehicleId?: string } | undefined;
  EditExpense: { expenseId: string };
  NotificationDetails: { notificationId: string };
  Profile: undefined;
  Settings: undefined;
  HelpFAQ: undefined;
  Contact: undefined;
  About: undefined;
};

export type { VehicleType };
