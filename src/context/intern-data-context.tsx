
"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Batch, ScannedIntern } from '@/lib/types';
import { INTERNS_DATA } from '@/lib/mock-data';

interface InternDataContextType {
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
  scannedInterns: ScannedIntern[];
  setScannedInterns: React.Dispatch<React.SetStateAction<ScannedIntern[]>>;
}

const InternDataContext = createContext<InternDataContextType | undefined>(undefined);

// Helper function to generate QR code data URL
const generateQRDataURL = (internId: string, internName: string, batchId: string) => {
  const qrValue = JSON.stringify({ internId, batchId, name: internName });
  return `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(qrValue)}`;
};

export function InternDataProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [scannedInterns, setScannedInterns] = useState<ScannedIntern[]>([]);

  useEffect(() => {
    // Populate QR codes for initial mock data
    const batchesWithQRCodes = INTERNS_DATA.map(batch => ({
      ...batch,
      interns: batch.interns.map(intern => ({
        ...intern,
        qrCode: generateQRDataURL(intern.id, intern.name, batch.id)
      }))
    }));
    setBatches(batchesWithQRCodes);
  }, []);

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

    