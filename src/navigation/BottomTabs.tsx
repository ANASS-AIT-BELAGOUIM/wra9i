import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { NotificationsListScreen } from '@/screens/notifications/NotificationsListScreen';
import { MoreScreen } from '@/screens/profile/MoreScreen';
import { VehicleListScreen } from '@/screens/vehicles/VehicleListScreen';
import { colors, shadows, spacing, typography } from '@/theme';
import type { BottomTabParamList } from '@/types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const labels: Record<keyof BottomTabParamList, string> = {
  Dashboard: 'Tableau',
  Vehicles: 'Véhicules',
  Notifications: 'Notifications',
  More: 'Plus',
};

const icons: Record<
  keyof BottomTabParamList,
  { active: React.ComponentProps<typeof Ionicons>['name']; idle: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  Dashboard: { active: 'grid', idle: 'grid-outline' },
  Vehicles: { active: 'car-sport', idle: 'car-sport-outline' },
  Notifications: { active: 'notifications', idle: 'notifications-outline' },
  More: { active: 'menu', idle: 'menu-outline' },
};

export function BottomTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, focused }) => (
          <Ionicons
            color={color}
            name={focused ? icons[route.name].active : icons[route.name].idle}
            size={24}
          />
        ),
        tabBarLabel: labels[route.name],
        tabBarLabelStyle: {
          fontSize: typography.sizes.caption,
          fontWeight: typography.weights.semibold,
        },
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 64 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, spacing.sm),
          paddingTop: spacing.sm,
          ...shadows.soft,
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
