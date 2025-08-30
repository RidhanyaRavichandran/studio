"use client";

import { useState } from "react";
import { QrCode, UserX, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { STUDENTS, ALL_STUDENT_IDS } from "@/lib/mock-data";
import type { Student, ScannedStudent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";

export default function AttendanceTracker() {
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMarkingAbsent, setIsMarkingAbsent] = useState(false);
  const { toast } = useToast();

  const handleScan = () => {
    const unScannedStudents = STUDENTS.filter(
      (s) => !scannedStudents.some((ss) => ss.id === s.id)
    );
    if (unScannedStudents.length === 0) {
      toast({
        variant: "destructive",
        title: "All students have been scanned.",
      });
      return;
    }
    const randomIndex = Math.floor(Math.random() * unScannedStudents.length);
    const newStudent = unScannedStudents[randomIndex];
    setScannedStudents((prev) => [
      { ...newStudent, scanTime: new Date() },
      ...prev,
    ]);
  };

  const handleRowClick = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };
  
  const handleMarkAbsent = async () => {
    setIsMarkingAbsent(true);
    const presentIds = new Set(scannedStudents.map(s => s.id));
    const absentIds = ALL_STUDENT_IDS.filter(id => !presentIds.has(id));

    if (absentIds.length === 0) {
        toast({
            title: "All students are present!",
            description: "No students to mark as absent."
        });
        setIsMarkingAbsent(false);
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await handleMarkAbsentees({ studentIds: absentIds, date: today });
    
    if (result.error) {
        toast({
            variant: "destructive",
            title: "Error",
            description: result.error,
        });
    } else {
        toast({
            title: "Success",
            description: result.message,
        });
    }
    setIsMarkingAbsent(false);
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's Attendance</CardTitle>
              <CardDescription>{format(new Date(), "EEEE, MMMM do, yyyy")}</CardDescription>
            </div>
            <Button variant="outline" onClick={handleMarkAbsent} disabled={isMarkingAbsent}>
                {isMarkingAbsent ? <Loader2 className="animate-spin" /> : <UserX />}
                Mark Absentees
            </Button>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center gap-8 p-8">
            <Button size="lg" className="h-16 px-10 text-xl" onClick={handleScan}>
              <QrCode className="mr-4 h-8 w-8" />
              Scan Student ID
            </Button>
            <div className="w-full">
              <h3 className="mb-4 text-lg font-medium">
                Scanned Students ({scannedStudents.length}/{STUDENTS.length})
              </h3>
              <AttendanceTable
                scannedStudents={scannedStudents}
                onRowClick={handleRowClick}
              />
            </div>
          </CardContent>
        </Card>
      </div>
      {selectedStudent && (
        <StudentSummaryDialog
          student={selectedStudent}
          isOpen={isDialogOpen}
          setIsOpen={setIsDialogOpen}
        />
      )}
    </>
  );
}
