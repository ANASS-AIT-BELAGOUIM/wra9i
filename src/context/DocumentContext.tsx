import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type VehicleDocument = {
  id: string;
  expiryDate: string;
  issuer: string;
  number: string;
  title: string;
};

type DocumentContextValue = {
  addDocument: (document: Omit<VehicleDocument, 'id'>) => string;
  documents: VehicleDocument[];
};

const DocumentContext = createContext<DocumentContextValue | null>(null);

export function DocumentProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<VehicleDocument[]>([]);

  const value = useMemo(
    () => ({
      addDocument: (document: Omit<VehicleDocument, 'id'>) => {
        const id = `${Date.now()}`;
        setDocuments((current) => [...current, { ...document, id }]);
        return id;
      },
      documents,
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
