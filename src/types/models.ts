export type VehicleType = 'personal_car' | 'taxi' | 'truck' | 'motorcycle';

export type Vehicle = {
  id: string;
  type: VehicleType;
  brand: string;
  model: string;
  licensePlate: string;
  year?: number;
  color?: string;
  fuelType?: string;
  transmission?: string;
  vin?: string;
  purchaseDate?: string;
  purchasePrice?: number;
  currentMileage?: number;
  photo?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type DocumentStatus = 'upToDate' | 'expiringSoon' | 'expired';

export type VehicleDocument = {
  id: string;
  vehicleId: string;
  type: string;
  number?: string;
  issuer?: string;
  expirationDate: string;
  status: DocumentStatus;
  notes?: string;
  filePath?: string;
  fileName?: string;
  createdAt: string;
  updatedAt: string;
};

export type MaintenanceRecord = {
  id: string;
  vehicleId: string;
  type: string;
  date: string;
  mileage?: number;
  cost?: number;
  garage?: string;
  technician?: string;
  nextMaintenanceDate?: string;
  nextMaintenanceMileage?: number;
  invoice?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type Expense = {
  id: string;
  vehicleId: string;
  category: string;
  title?: string;
  amount: number;
  paymentMethod?: string;
  date: string;
  description?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
};

export type AppSettings = {
  language: 'fr';
  theme: 'light';
  notificationsEnabled: boolean;
  notificationPermission: 'unknown' | 'granted' | 'denied' | 'blocked';
  cameraPermission: 'unknown' | 'granted' | 'denied' | 'blocked';
  appVersion: string;
  createdAt: string;
  updatedAt: string;
};

export type NotificationPriority = 'critical' | 'high' | 'normal';
export type NotificationStatus = 'unread' | 'read' | 'completed';
export type NotificationType = 'document' | 'maintenance';

export type AppNotification = {
  id: string;
  vehicleId: string;
  relatedItemId: string;
  type: NotificationType;
  title: string;
  message: string;
  priority: NotificationPriority;
  status: NotificationStatus;
  scheduledDate: string;
  createdAt: string;
  updatedAt: string;
};
