
"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import type { Batch } from '@/lib/types';
import { STUDENTS_DATA } from '@/lib/mock-data';

interface StudentDataContextType {
  batches: Batch[];
  setBatches: React.Dispatch<React.SetStateAction<Batch[]>>;
}

const StudentDataContext = createContext<StudentDataContextType | undefined>(undefined);

export function StudentDataProvider({ children }: { children: ReactNode }) {
  const [batches, setBatches] = useState<Batch[]>(STUDENTS_DATA);

  return (
    <StudentDataContext.Provider value={{ batches, setBatches }}>
      {children}
    </StudentDataContext.Provider>
  );
}

export function useStudentData() {
  const context = useContext(StudentDataContext);
  if (context === undefined) {
    throw new Error('useStudentData must be used within a StudentDataProvider');
  }
  return context;
}
