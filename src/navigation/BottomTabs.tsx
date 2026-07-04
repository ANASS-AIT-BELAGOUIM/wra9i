import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, Text } from 'react-native';

import { DocumentsListScreen } from '@/screens/documents/DocumentsListScreen';
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { MaintenanceListScreen } from '@/screens/maintenance/MaintenanceListScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { VehicleListScreen } from '@/screens/vehicles/VehicleListScreen';
import { colors, spacing, typography } from '@/theme';
import type { BottomTabParamList } from '@/types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const tabIcons: Record<keyof BottomTabParamList, string> = {
  Dashboard: '⌂',
  Vehicles: '◇',
  Documents: '▤',
  Maintenance: '✓',
  Profile: '○',
};

const tabLabels: Record<keyof BottomTabParamList, string> = {
  Dashboard: 'Accueil',
  Vehicles: 'Véhicules',
  Documents: 'Documents',
  Maintenance: 'Entretien',
  Profile: 'Profil',
};

export function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShadowVisible: false,
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color }) => (
          <Text style={[styles.icon, { color }]}>{tabIcons[route.name]}</Text>
        ),
        tabBarLabel: tabLabels[route.name],
        tabBarLabelStyle: styles.tabLabel,
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen
        component={DashboardScreen}
        name="Dashboard"
        options={{ headerTitle: 'Accueil' }}
      />
      <Tab.Screen
        component={VehicleListScreen}
        name="Vehicles"
        options={{ headerTitle: 'Véhicules' }}
      />
      <Tab.Screen
        component={DocumentsListScreen}
        name="Documents"
        options={{ headerTitle: 'Documents' }}
      />
      <Tab.Screen
        component={MaintenanceListScreen}
        name="Maintenance"
        options={{ headerTitle: 'Entretien' }}
      />
      <Tab.Screen
        component={ProfileScreen}
        name="Profile"
        options={{ headerTitle: 'Profil' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
  },
  headerTitle: {
    color: colors.text,
    fontSize: typography.sizes.subtitle,
    fontWeight: typography.weights.semibold,
  },
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    height: 68,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  tabLabel: {
    fontSize: typography.sizes.caption,
    fontWeight: typography.weights.medium,
  },
  icon: {
    fontSize: 22,
    fontWeight: typography.weights.bold,
  },
});
