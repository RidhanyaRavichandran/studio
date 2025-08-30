export interface Student {
  id: string;
  name: string;
  avatarUrl: string;
}

export interface ScannedStudent extends Student {
  scanTime: Date;
}
