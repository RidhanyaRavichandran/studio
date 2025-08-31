import type { Student, Batch } from "@/lib/types";

export const STUDENTS_DATA: Batch[] = [
  {
    id: "B01",
    name: "Batch A - Computer Science",
    students: [
      { id: "S001", name: "Liam Johnson", avatarUrl: "https://picsum.photos/seed/liam/100/100", email: "liam.johnson@example.com" },
      { id: "S002", name: "Olivia Smith", avatarUrl: "https://picsum.photos/seed/olivia/100/100", email: "olivia.smith@example.com" },
      { id: "S003", name: "Noah Williams", avatarUrl: "https://picsum.photos/seed/noah/100/100", email: "noah.williams@example.com" },
      { id: "S004", name: "Emma Brown", avatarUrl: "https://picsum.photos/seed/emma/100/100", email: "emma.brown@example.com" },
      { id: "S005", name: "Oliver Jones", avatarUrl: "https://picsum.photos/seed/oliver/100/100", email: "oliver.jones@example.com" },
    ],
  },
  {
    id: "B02",
    name: "Batch B - Electrical Engineering",
    students: [
      { id: "S006", name: "Ava Garcia", avatarUrl: "https://picsum.photos/seed/ava/100/100", email: "ava.garcia@example.com" },
      { id: "S007", name: "Elijah Miller", avatarUrl: "https://picsum.photos/seed/elijah/100/100", email: "elijah.miller@example.com" },
      { id: "S008", name: "Charlotte Davis", avatarUrl: "https://picsum.photos/seed/charlotte/100/100", email: "charlotte.davis@example.com" },
      { id: "S009", name: "James Rodriguez", avatarUrl: "https://picsum.photos/seed/james/100/100", email: "james.rodriguez@example.com" },
      { id: "S010", name: "Sophia Martinez", avatarUrl: "https://picsum.photos/seed/sophia/100/100", email: "sophia.martinez@example.com" },
    ],
  },
    {
    id: "B03",
    name: "Batch C - Mechanical Engineering",
    students: [
      { id: "S011", name: "Benjamin Hernandez", avatarUrl: "https://picsum.photos/seed/benjamin/100/100", email: "benjamin.hernandez@example.com" },
      { id: "S012", name: "Isabella Lopez", avatarUrl: "https://picsum.photos/seed/isabella/100/100", email: "isabella.lopez@example.com" },
      { id: "S013", name: "Lucas Gonzalez", avatarUrl: "https://picsum.photos/seed/lucas/100/100", email: "lucas.gonzalez@example.com" },
      { id: "S014", name: "Mia Wilson", avatarUrl: "https://picsum.photos/seed/mia/100/100", email: "mia.wilson@example.com" },
      { id: "S015", name: "Henry Anderson", avatarUrl: "https://picsum.photos/seed/henry/100/100", email: "henry.anderson@example.com" },
    ],
  },
];


export const STUDENTS: Student[] = STUDENTS_DATA.flatMap(batch => batch.students);
export const ALL_STUDENT_IDS = STUDENTS.map(s => s.id);
