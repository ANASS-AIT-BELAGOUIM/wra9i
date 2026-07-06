import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { NotificationsListScreen } from '@/screens/notifications/NotificationsListScreen';
import { MoreScreen } from '@/screens/profile/MoreScreen';
import { VehicleListScreen } from '@/screens/vehicles/VehicleListScreen';
import { colors, shadows, spacing, typography } from '@/theme';
import type { BottomTabParamList } from '@/types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const labels: Record<keyof BottomTabParamList, string> = {
  Dashboard: 'Accueil',
  Vehicles: 'Véhicules',
  Notifications: 'Alertes',
  More: 'Plus',
};

const icons: Record<
  keyof BottomTabParamList,
  { active: React.ComponentProps<typeof Ionicons>['name']; idle: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  Dashboard: { active: 'home', idle: 'home-outline' },
  Vehicles: { active: 'car-sport', idle: 'car-sport-outline' },
  Notifications: { active: 'notifications', idle: 'notifications-outline' },
  More: { active: 'ellipsis-horizontal', idle: 'ellipsis-horizontal-outline' },
};

export function BottomTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, focused }) => (
          <Ionicons
            color={color}
            name={focused ? icons[route.name].active : icons[route.name].idle}
            size={22}
          />
        ),
        tabBarLabel: labels[route.name],
        tabBarLabelStyle: {
          fontSize: typography.sizes.caption,
          fontWeight: typography.weights.semibold,
          marginTop: 2,
        },
        tabBarStyle: {
          position: 'absolute',
          bottom: Math.max(spacing.md, insets.bottom),
          left: spacing.md,
          right: spacing.md,
          backgroundColor: 'rgba(255, 255, 255, 0.95)',
          borderRadius: 24,
          height: 68,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: 'rgba(13, 43, 69, 0.06)',
          paddingBottom: 8,
          paddingTop: 10,
          ...shadows.floating,
        },
      })}
    >
      <Tab.Screen component={DashboardScreen} name="Dashboard" />
      <Tab.Screen component={VehicleListScreen} name="Vehicles" />
      <Tab.Screen component={NotificationsListScreen} name="Notifications" />
      <Tab.Screen component={MoreScreen} name="More" />
    </Tab.Navigator>
  );
}
