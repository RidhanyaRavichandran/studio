import type { Student, Batch } from "@/lib/types";

export const STUDENTS_DATA: Batch[] = [
  {
    id: "B01",
    name: "Batch A - Computer Science",
    students: [
      { id: "S001", name: "Liam Johnson", avatarUrl: "https://picsum.photos/seed/liam/100/100", email: "liam.johnson@example.com", phone: "555-0101" },
      { id: "S002", name: "Olivia Smith", avatarUrl: "https://picsum.photos/seed/olivia/100/100", email: "olivia.smith@example.com", phone: "555-0102" },
      { id: "S003", name: "Noah Williams", avatarUrl: "https://picsum.photos/seed/noah/100/100", email: "noah.williams@example.com", phone: "555-0103" },
      { id: "S004", name: "Emma Brown", avatarUrl: "https://picsum.photos/seed/emma/100/100", email: "emma.brown@example.com", phone: "555-0104" },
      { id: "S005", name: "Oliver Jones", avatarUrl: "https://picsum.photos/seed/oliver/100/100", email: "oliver.jones@example.com", phone: "555-0105" },
    ],
  },
  {
    id: "B02",
    name: "Batch B - Electrical Engineering",
    students: [
      { id: "S006", name: "Ava Garcia", avatarUrl: "https://picsum.photos/seed/ava/100/100", email: "ava.garcia@example.com", phone: "555-0106" },
      { id: "S007", name: "Elijah Miller", avatarUrl: "https://picsum.photos/seed/elijah/100/100", email: "elijah.miller@example.com", phone: "555-0107" },
      { id: "S008", name: "Charlotte Davis", avatarUrl: "https://picsum.photos/seed/charlotte/100/100", email: "charlotte.davis@example.com", phone: "555-0108" },
      { id: "S009", name: "James Rodriguez", avatarUrl: "https://picsum.photos/seed/james/100/100", email: "james.rodriguez@example.com", phone: "555-0109" },
      { id: "S010", name: "Sophia Martinez", avatarUrl: "https://picsum.photos/seed/sophia/100/100", email: "sophia.martinez@example.com", phone: "555-0110" },
    ],
  },
    {
    id: "B03",
    name: "Batch C - Mechanical Engineering",
    students: [
      { id: "S011", name: "Benjamin Hernandez", avatarUrl: "https://picsum.photos/seed/benjamin/100/100", email: "benjamin.hernandez@example.com", phone: "555-0111" },
      { id: "S012", name: "Isabella Lopez", avatarUrl: "https://picsum.photos/seed/isabella/100/100", email: "isabella.lopez@example.com", phone: "555-0112" },
      { id: "S013", name: "Lucas Gonzalez", avatarUrl: "https://picsum.photos/seed/lucas/100/100", email: "lucas.gonzalez@example.com", phone: "555-0113" },
      { id: "S014", name: "Mia Wilson", avatarUrl: "https://picsum.photos/seed/mia/100/100", email: "mia.wilson@example.com", phone: "555-0114" },
      { id: "S015", name: "Henry Anderson", avatarUrl: "https://picsum.photos/seed/henry/100/100", email: "henry.anderson@example.com", phone: "555-0115" },
    ],
  },
];


export const STUDENTS: Student[] = STUDENTS_DATA.flatMap(batch => batch.students);
export const ALL_STUDENT_IDS = STUDENTS.map(s => s.id);
