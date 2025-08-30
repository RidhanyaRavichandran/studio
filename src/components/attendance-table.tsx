import { format } from "date-fns";
import type { Student, ScannedStudent } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface AttendanceTableProps {
  scannedStudents: ScannedStudent[];
  onRowClick: (student: Student) => void;
}

export default function AttendanceTable({
  scannedStudents,
  onRowClick,
}: AttendanceTableProps) {
  if (scannedStudents.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-lg border-2 border-dashed bg-card">
        <p className="text-muted-foreground">No students scanned yet. Start scanning to see them here.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Status</TableHead>
            <TableHead>Student</TableHead>
            <TableHead className="text-right">Scan Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {scannedStudents.map((student) => (
            <TableRow
              key={student.id}
              onClick={() => onRowClick(student)}
              className="cursor-pointer"
            >
              <TableCell>
                <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                    </span>
                    <span className="font-medium text-accent-foreground">Present</span>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={student.avatarUrl} alt={student.name} data-ai-hint="student person" />
                    <AvatarFallback>{student.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{student.name}</span>
                </div>
              </TableCell>
              <TableCell className="text-right">
                {format(student.scanTime, "p")}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
