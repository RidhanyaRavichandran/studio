
"use client";

import type { Intern, AttendanceStatus } from "@/lib/types";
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

interface InternAttendanceListProps {
  interns: Intern[];
  attendance: Record<string, AttendanceStatus>;
  onStatusChange: (internId: string, status: AttendanceStatus) => void;
  onRowClick: (intern: Intern) => void;
}

export default function InternAttendanceList({
  interns,
  attendance,
  onStatusChange,
  onRowClick,
}: InternAttendanceListProps) {
  return (
    <div className="rounded-lg border max-h-[500px] overflow-y-auto">
      <Table>
        <TableHeader className="sticky top-0 bg-card">
          <TableRow>
            <TableHead>Intern</TableHead>
            <TableHead className="text-right w-[250px]">Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {interns.length === 0 ? (
            <TableRow>
              <TableCell colSpan={2} className="h-24 text-center">
                <p className="text-muted-foreground">No interns in this batch.</p>
              </TableCell>
            </TableRow>
          ) : (
            interns.map((intern) => (
              <TableRow key={intern.id} className="table-row-interactive">
                <TableCell>
                  <div 
                    className="font-medium cursor-pointer hover:underline"
                    onClick={() => onRowClick(intern)}
                  >
                    {intern.name}
                  </div>
                  <div className="text-sm text-muted-foreground">{intern.id}</div>
                </TableCell>
                <TableCell className="text-right">
                  <RadioGroup
                    value={attendance[intern.id]}
                    onValueChange={(value) => onStatusChange(intern.id, value as AttendanceStatus)}
                    className="flex justify-end gap-4"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Present" id={`${intern.id}-present`} className="data-[state=checked]:border-green-500 data-[state=checked]:text-green-500" />
                      <Label htmlFor={`${intern.id}-present`} className="text-green-500 font-medium">Present</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Absent" id={`${intern.id}-absent`} className="data-[state=checked]:border-red-500 data-[state=checked]:text-red-500" />
                      <Label htmlFor={`${intern.id}-absent`} className="text-red-500 font-medium">Absent</Label>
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
