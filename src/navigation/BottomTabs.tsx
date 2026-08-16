import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation, type NavigationProp } from '@react-navigation/native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AddActionModal } from '@/components';
import { DashboardScreen } from '@/screens/dashboard/DashboardScreen';
import { DocumentsTabScreen } from '@/screens/documents/DocumentsTabScreen';
import { SettingsScreen } from '@/screens/profile/SettingsScreen';
import { VehicleListScreen } from '@/screens/vehicles/VehicleListScreen';
import { colors, shadows, spacing, typography } from '@/theme';
import type { BottomTabParamList, RootStackParamList } from '@/types';
import { navigateToAddDocument } from '@/utils/navigationHelpers';

const Tab = createBottomTabNavigator<BottomTabParamList>();

const labels: Record<keyof BottomTabParamList, string> = {
  Dashboard: 'Accueil',
  Vehicles: 'Véhicules',
  Add: 'Ajouter',
  Documents: 'Documents',
  Profile: 'Profil',
};

const icons: Record<
  keyof BottomTabParamList,
  { active: React.ComponentProps<typeof Ionicons>['name']; idle: React.ComponentProps<typeof Ionicons>['name'] }
> = {
  Dashboard: { active: 'home', idle: 'home-outline' },
  Vehicles: { active: 'car-sport', idle: 'car-sport-outline' },
  Add: { active: 'add', idle: 'add' },
  Documents: { active: 'document-text', idle: 'document-text-outline' },
  Profile: { active: 'person', idle: 'person-outline' },
};

/** Placeholder screen for the center FAB tab (never actually rendered). */
function AddPlaceholder() {
  return <View />;
}

/** Center FAB button rendered as a custom tab bar button. */
function AddTabButton({ onPress }: { onPress?: () => void }) {
  return (
    <Pressable
      accessibilityLabel="Ajouter"
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.fabContainer, pressed && styles.fabPressed]}
    >
      <View style={styles.fab}>
        <Ionicons color={colors.white} name="add" size={28} />
      </View>
    </Pressable>
  );
}

export function BottomTabs() {
  const insets = useSafeAreaInsets();
  const rootNavigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarHideOnKeyboard: true,
          tabBarIcon: ({ color, focused }) => {
            if (route.name === 'Add') return null; // The FAB replaces the icon
            return (
              <Ionicons
                color={color}
                name={focused ? icons[route.name].active : icons[route.name].idle}
                size={22}
              />
            );
          },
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
            height: 72,
            borderTopWidth: 0,
            borderWidth: 1,
            borderColor: 'rgba(13, 43, 69, 0.06)',
            paddingBottom: 6,
            paddingTop: 8,
            ...shadows.floating,
          },
        })}
      >
        <Tab.Screen component={DashboardScreen} name="Dashboard" />
        <Tab.Screen component={VehicleListScreen} name="Vehicles" />
        <Tab.Screen
          component={AddPlaceholder}
          listeners={({ navigation }) => ({
            tabPress: (e) => {
              e.preventDefault();
              const state = navigation.getState();
              const currentTab = state.routes[state.index]?.name;
              if (currentTab === 'Vehicles') {
                rootNavigation.navigate('ChooseVehicleType');
              } else if (currentTab === 'Documents') {
                void navigateToAddDocument(rootNavigation);
              } else {
                setShowAddModal(true);
              }
            },
          })}
          name="Add"
          options={{
            tabBarButton: (props) => (
              <AddTabButton onPress={props.onPress as (() => void) | undefined} />
            ),
          }}
        />
        <Tab.Screen component={DocumentsTabScreen} name="Documents" />
        <Tab.Screen component={SettingsScreen} name="Profile" />
      </Tab.Navigator>

      <AddActionModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAddVehicle={() => rootNavigation.navigate('ChooseVehicleType')}
        onAddDocument={() => void navigateToAddDocument(rootNavigation)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    top: -14,
    width: 60,
  },
  fab: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 999,
    elevation: 6,
    height: 56,
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    width: 56,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.92 }],
  },
});
