import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type VehicleDocument = {
  addedAt?: string;
  id: string;
  expiryDate: string;
  fileName?: string;
  fileSize?: string;
  fileType?: string;
  fileUri?: string;
  issuer: string;
  number: string;
  pages?: string;
  title: string;
};

type DocumentContextValue = {
  addDocument: (document: Omit<VehicleDocument, 'id'>) => string;
  deleteDocument: (documentId: string) => void;
  documents: VehicleDocument[];
  updateDocument: (
    documentId: string,
    updates: Partial<Omit<VehicleDocument, 'id'>>,
  ) => void;
};

const DocumentContext = createContext<DocumentContextValue | null>(null);
const DOCUMENTS_STORAGE_KEY = '@wra9i:documents';

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    void AsyncStorage.getItem(DOCUMENTS_STORAGE_KEY)
      .then((storedDocuments) => {
        if (storedDocuments) {
          setDocuments(JSON.parse(storedDocuments) as VehicleDocument[]);
        }
      })
      .catch(() => undefined)
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (hydrated) {
      void AsyncStorage.setItem(DOCUMENTS_STORAGE_KEY, JSON.stringify(documents));
    }
  }, [documents, hydrated]);

  const value = useMemo(
    () => ({
      addDocument: (document: Omit<VehicleDocument, 'id'>) => {
        const id = `${Date.now()}`;
        setDocuments((current) => [...current, { ...document, id }]);
        return id;
      },
      deleteDocument: (documentId: string) => {
        setDocuments((current) =>
          current.filter((document) => document.id !== documentId),
        );
      },
      documents,
      updateDocument: (
        documentId: string,
        updates: Partial<Omit<VehicleDocument, 'id'>>,
      ) => {
        setDocuments((current) =>
          current.map((document) =>
            document.id === documentId
              ? { ...document, ...updates, id: document.id }
              : document,
          ),
        );
      },
    }),
    [documents],
  );

  return <DocumentContext.Provider value={value}>{children}</DocumentContext.Provider>;
}

export function useDocuments() {
  const context = useContext(DocumentContext);

  if (!context) {
    throw new Error('useDocuments must be used inside DocumentProvider');
  }

  return context;
}

export type DocumentStatus = 'current' | 'soon' | 'expired';

export function getDocumentStatus(expiryDate: string): DocumentStatus {
  const expiry = new Date(`${expiryDate}T23:59:59`);
  const now = new Date();
  const daysRemaining = Math.ceil(
    (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (daysRemaining < 0) return 'expired';
  if (daysRemaining <= 60) return 'soon';
  return 'current';
}
