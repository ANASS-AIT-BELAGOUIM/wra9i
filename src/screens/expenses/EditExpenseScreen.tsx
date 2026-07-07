import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Alert } from 'react-native';

import { AppHeader, Screen, StateView } from '@/components';
import { useExpenses } from '@/context/ExpenseContext';
import { useVehicle } from '@/context/VehicleContext';
import type { RootStackParamList } from '@/types';

import { ExpenseForm } from './ExpenseForm';

type Props = NativeStackScreenProps<RootStackParamList, 'EditExpense'>;

export function EditExpenseScreen({ navigation, route }: Props) {
  const { expenses, updateExpense } = useExpenses();
  const { vehicles } = useVehicle();
  const expense = expenses.find((item) => item.id === route.params.expenseId);

  if (!expense) {
    return (
      <Screen hasTabBar={false}>
        <StateView
          actionLabel="Retour"
          description="Cette dépense a peut-être été supprimée."
          onAction={() => navigation.goBack()}
          title="Dépense introuvable"
          tone="error"
        />
      </Screen>
    );
  }

  return (
    <Screen hasTabBar={false}>
      <AppHeader
        onBack={() => navigation.goBack()}
        title="Modifier la dépense"
        align="center"
      />
      <ExpenseForm
        initial={expense}
        onCancel={() => navigation.goBack()}
        onSubmit={async (values) => {
          try {
            await updateExpense(expense.id, values);
            Alert.alert('Dépense mise à jour', 'Les modifications sont enregistrées.');
            navigation.goBack();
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
