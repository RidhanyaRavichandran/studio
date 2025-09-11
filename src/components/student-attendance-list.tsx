
"use client";

import type { Student, AttendanceStatus } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface StudentAttendanceListProps {
  students: Student[];
  attendance: Record<string, AttendanceStatus>;
  onStatusChange: (studentId: string, status: AttendanceStatus) => void;
  onRowClick: (student: Student) => void;
}

export default function StudentAttendanceList({
  students,
  attendance,
  onStatusChange,
  onRowClick,
}: StudentAttendanceListProps) {
  return (
    <div className="rounded-lg border max-h-[500px] overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead>Student</TableHead>
            <TableHead className="text-right w-[250px]">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {students.length === 0 ? (
            <TableRow>
              <TableCell colSpan={2} className="h-24 text-center">
                <p className="text-muted-foreground">No students in this batch.</p>
              </TableCell>
            </TableRow>
          ) : (
            students.map((student) => (
              <TableRow key={student.id} className="table-row-interactive">
                <TableCell>
                  <div 
                    className="font-medium cursor-pointer hover:underline"
                    onClick={() => onRowClick(student)}
                  >
                    {student.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{student.id}</div>
                </TableCell>
                <TableCell className="text-right">
                  <RadioGroup
                    value={attendance[student.id]}
                    onValueChange={(value) => onStatusChange(student.id, value as AttendanceStatus)}
                    className="flex justify-end gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Present" id={`${student.id}-present`} className="data-[state=checked]:border-green-500 data-[state=checked]:text-green-500" />
                      <Label htmlFor={`${student.id}-present`} className="text-green-500 font-medium">Present</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Absent" id={`${student.id}-absent`} className="data-[state=checked]:border-red-500 data-[state=checked]:text-red-500" />
                      <Label htmlFor={`${student.id}-absent`} className="text-red-500 font-medium">Absent</Label>
                    </div>
                  </RadioGroup>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
