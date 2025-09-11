import type { Student, Batch } from "@/lib/types";

export const STUDENTS_DATA: Batch[] = [
  {
    id: "B01",
    name: "Batch A - Computer Science",
    students: [
      { id: "S001", name: "Liam Johnson", email: "liam.johnson@example.com", phone: "555-0101" },
      { id: "S002", name: "Olivia Smith", email: "olivia.smith@example.com", phone: "555-0102" },
      { id: "S003", name: "Noah Williams", email: "noah.williams@example.com", phone: "555-0103" },
      { id: "S004", name: "Emma Brown", email: "emma.brown@example.com", phone: "555-0104" },
      { id: "S005", name: "Oliver Jones", email: "oliver.jones@example.com", phone: "555-0105" },
    ],
  },
  {
    id: "B02",
    name: "Batch B - Electrical Engineering",
    students: [
      { id: "S006", name: "Ava Garcia", email: "ava.garcia@example.com", phone: "555-0106" },
      { id: "S007", name: "Elijah Miller", email: "elijah.miller@example.com", phone: "555-0107" },
      { id: "S008", name: "Charlotte Davis", email: "charlotte.davis@example.com", phone: "555-0108" },
      { id: "S009", name: "James Rodriguez", email: "james.rodriguez@example.com", phone: "555-0109" },
      { id: "S010", name: "Sophia Martinez", email: "sophia.martinez@example.com", phone: "555-0110" },
    ],
  },
    {
    id: "B03",
    name: "Batch C - Mechanical Engineering",
    students: [
      { id: "S011", name: "Benjamin Hernandez", email: "benjamin.hernandez@example.com", phone: "555-0111" },
      { id: "S012", name: "Isabella Lopez", email: "isabella.lopez@example.com", phone: "555-0112" },
      { id: "S013", name: "Lucas Gonzalez", email: "lucas.gonzalez@example.com", phone: "555-0113" },
      { id: "S014", name: "Mia Wilson", email: "mia.wilson@example.com", phone: "555-0114" },
      { id: "S015", name: "Henry Anderson", email: "henry.anderson@example.com", phone: "555-0115" },
    ],
  },
];


export const STUDENTS: Student[] = STUDENTS_DATA.flatMap(batch => batch.students);
export const ALL_STUDENT_IDS = STUDENTS.map(s => s.id);
