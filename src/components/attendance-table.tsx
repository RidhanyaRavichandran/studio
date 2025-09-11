
import { format } from "date-fns";
import type { Intern, ScannedIntern } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface AttendanceTableProps {
  scannedInterns: ScannedIntern[];
  onRowClick: (intern: Intern) => void;
}

export default function AttendanceTable({
  scannedInterns,
  onRowClick,
}: AttendanceTableProps) {

  return (
    <div className="rounded-lg border h-[400px] overflow-y-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Status</TableHead>
            <TableHead>Intern</TableHead>
            <TableHead className="text-right">Marked At</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {scannedInterns.length === 0 ? (
            <TableRow>
              <TableCell colSpan={3} className="h-full text-center">
                 <div className="flex h-full items-center justify-center">
                    <p className="text-muted-foreground">No interns marked present yet.</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            scannedInterns.map((intern) => (
              <TableRow
                key={intern.id}
                onClick={() => onRowClick(intern)}
                className="cursor-pointer table-row-interactive"
              >
                <TableCell>
                  <div className="flex items-center gap-2">
                      <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                      </span>
                      <span className="font-medium">Present</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{intern.name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {format(intern.scanTime, "p")}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
