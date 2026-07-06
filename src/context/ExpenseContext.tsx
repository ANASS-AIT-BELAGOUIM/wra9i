import { useAppData } from './AppDataContext';

export type { Expense } from '@/types/models';

export function useExpenses() {
  const data = useAppData();
  return {
    addExpense: data.addExpense,
    deleteExpense: data.deleteExpense,
    error: data.error,
    expenses: data.expenses,
    loading: data.loading,
    retry: data.retry,
    updateExpense: data.updateExpense,
  };
}
