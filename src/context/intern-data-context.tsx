
"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import type { Batch, ScannedIntern } from '@/lib/types';
import { INTERNS_DATA } from '@/lib/mock-data';

interface InternDataContextType {
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
  scannedInterns: ScannedIntern[];
  setScannedInterns: React.Dispatch<React.SetStateAction<ScannedIntern[]>>;
}

const InternDataContext = createContext<InternDataContextType | undefined>(undefined);

export function InternDataProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<Batch[]>(INTERNS_DATA);
  const [scannedInterns, setScannedInterns] = useState<ScannedIntern[]>([]);

  return (
    <InternDataContext.Provider value={{ batches, setBatches, scannedInterns, setScannedInterns }}>
      {children}
    </InternDataContext.Provider>
  );
}

export function useInternData() {
  const context = useContext(InternDataContext);
  if (context === undefined) {
    throw new Error('useInternData must be used within a InternDataProvider');
  }
  return context;
}
