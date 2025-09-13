
export interface Intern {
  id: string;
  name: string;
  email: string;
  phone: string;
  qrCode?: string;
}

export interface ScannedIntern extends Intern {
  scanTime: Date;
  batchId: string;
}

export interface Batch {
  id: string;
  name: string;
  interns: Intern[];
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Unmarked';
