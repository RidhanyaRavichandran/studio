
"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import type { Batch } from '@/lib/types';
import { INTERNS_DATA } from '@/lib/mock-data';

interface InternDataContextType {
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
}

const InternDataContext = createContext<InternDataContextType | undefined>(undefined);

export function InternDataProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<Batch[]>(INTERNS_DATA);

  return (
    <InternDataContext.Provider value={{ batches, setBatches }}>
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
