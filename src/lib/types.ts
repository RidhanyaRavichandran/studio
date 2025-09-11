export interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface ScannedStudent extends Student {
  scanTime: Date;
}

export interface Batch {
  id: string;
  name: string;
  students: Student[];
}

export type AttendanceStatus = 'Present' | 'Absent' | 'Unmarked';
