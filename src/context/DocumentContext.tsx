import { useAppData } from './AppDataContext';

export type {
  DocumentStatus,
  VehicleDocument,
} from '@/types/models';
export { getDocumentStatus } from '@/utils/date';

export function useDocuments() {
  const data = useAppData();
  return {
    addDocument: data.addDocument,
    clearError: data.clearError,
    deleteDocument: data.deleteDocument,
    documents: data.documents,
    error: data.error,
    loading: data.loading,
    retry: data.retry,
    updateDocument: data.updateDocument,
  };
}
