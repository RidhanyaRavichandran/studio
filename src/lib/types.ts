export interface Student {
  id: string;
  name: string;
  avatarUrl: string;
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
