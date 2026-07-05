import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, View } from 'react-native';

import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { DocumentsListScreen } from '@/screens/documents/DocumentsListScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ChooseVehicleTypeScreen } from '@/screens/vehicles/ChooseVehicleTypeScreen';
import { VehicleListScreen } from '@/screens/vehicles/VehicleListScreen';
import { colors, radii, shadows, spacing, typography } from '@/theme';
import type { BottomTabParamList } from '@/types';

const Tab = createBottomTabNavigator<BottomTabParamList>();

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const tabIcons: Record<keyof BottomTabParamList, IoniconName> = {
  Add: 'add',
  Dashboard: 'home',
  Documents: 'document-text-outline',
  Profile: 'person-outline',
  Vehicles: 'car-sport-outline',
};

const tabLabels: Record<keyof BottomTabParamList, string> = {
  Add: 'Ajouter',
  Dashboard: 'Accueil',
  Documents: 'Documents',
  Profile: 'Profil',
  Vehicles: 'Véhicules',
};

export function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShadowVisible: false,
        headerShown: route.name !== 'Dashboard',
        headerStyle: styles.header,
        headerTitleStyle: styles.headerTitle,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#8A9BB7',
        tabBarHideOnKeyboard: true,
        tabBarIcon: ({ color, focused }) =>
          route.name === 'Add' ? (
            <View style={styles.addButton}>
              <Ionicons color={colors.white} name="add" size={38} />
            </View>
          ) : (
            <Ionicons
              color={color}
              name={
                focused
                  ? ({
                      Dashboard: 'home',
                      Documents: 'document-text',
                      Profile: 'person',
                      Vehicles: 'car-sport',
                    } as const)[route.name]
                  : tabIcons[route.name]
              }
              size={24}
            />
          ),
        tabBarItemStyle: styles.tabItem,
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
        options={{ headerShown: false }}
      />
      <Tab.Screen
        component={ChooseVehicleTypeScreen}
        name="Add"
        options={{ headerShown: false }}
      />
      <Tab.Screen
        component={DocumentsListScreen}
        name="Documents"
        options={{ headerTitle: 'Documents' }}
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
    borderTopColor: '#EEF2F7',
    height: 82,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
    ...shadows.soft,
  },
  tabItem: {
    paddingTop: spacing.xs,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: typography.weights.semibold,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderColor: '#DDEAFF',
    borderRadius: radii.round,
    borderWidth: 5,
    height: 64,
    justifyContent: 'center',
    marginTop: -28,
    width: 64,
    ...shadows.floating,
  },
});
