import type { NavigatorScreenParams } from '@react-navigation/native';

import type { VehicleType } from './models';
import type { VehicleDocument } from './models';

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
  CameraGalleryPermission: { returnToForm?: boolean } | undefined;
  NotificationPermission: {
    redirectTo?: 'AddDocument' | 'MainTabs';
    vehicleId?: string;
  } | undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList> | undefined;
  GlobalSearch: undefined;
  NotFound: undefined;
  ChooseVehicleType: undefined;
  AddVehicle: { vehicleType: VehicleType };
  VehicleAdded: { vehicleId: string };
  VehicleDetails: { vehicleId: string };
  EditVehicle: { vehicleId: string };
  AddDocument: { vehicleId?: string } | undefined;
  DocumentsList: { vehicleId?: string } | undefined;
  UploadPdf: { documentValues: Partial<VehicleDocument>, isEdit?: boolean, documentId?: string };
  DocumentAdded: { documentId: string };
  ViewDocument: { documentId: string };
  EditDocument: { documentId: string };
  NotificationDetails: { notificationId: string };
  NotificationsList: undefined;
  EditProfile: undefined;
  Settings: undefined;
  HelpFAQ: undefined;
  Contact: undefined;
  About: undefined;
};

export type { VehicleType };
