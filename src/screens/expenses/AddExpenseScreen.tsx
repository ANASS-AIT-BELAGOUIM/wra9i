import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useExpenses } from '@/context/ExpenseContext';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { ExpenseForm } from './ExpenseForm';

type Props = NativeStackScreenProps<RootStackParamList, 'AddExpense'>;

export function AddExpenseScreen({ navigation, route }: Props) {
  const { addExpense } = useExpenses();
  const { vehicles } = useVehicle();

  if (vehicles.length === 0) {
    return (
      <Screen hasTabBar={false}>
        <AppHeader
          onBack={() => navigation.goBack()}
          title="Ajouter une dépense"
          align="center"
        />
        <StateView
          actionLabel="Ajouter un véhicule"
          description="Chaque dépense doit être rattachée à un véhicule."
          onAction={() => navigation.navigate('ChooseVehicleType')}
          title="Aucun véhicule"
        />
      </Screen>
    );
  }

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Ajouter une dépense"
        align="center"
      />
      <ExpenseForm
        initialVehicleId={route.params?.vehicleId}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          try {
            const expenseId = await addExpense(values);
            navigation.replace('ExpenseAdded', { expenseId });
          } catch {
            Alert.alert(
              'Enregistrement impossible',
              'Vos données précédentes sont conservées. Réessayez.',
            );
          }
        }}
        vehicles={vehicles}
      />
    </Screen>
  );
}
