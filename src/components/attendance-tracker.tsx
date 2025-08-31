
"use client";

import { useState } from "react";
import { UserX, Loader2, FileSpreadsheet, User } from "lucide-react";
import { format } from "date-fns";
import { STUDENTS } from "@/lib/mock-data";
import type { Student, ScannedStudent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Input } from "./ui/input";
import * as XLSX from "xlsx";


export default function AttendanceTracker() {
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMarkingAbsent, setIsMarkingAbsent] = useState(false);
  const [manualStudentId, setManualStudentId] = useState("");
  const { toast } = useToast();

  const handleMarkPresent = (studentId: string | undefined) => {
    if (!studentId) {
      toast({
        variant: "destructive",
        title: "Scan Failed",
        description: "Could not identify a valid student.",
      });
      return;
    }
    
    const student = STUDENTS.find((s) => s.id === studentId);
    if (student) {
      if (!scannedStudents.some((ss) => ss.id === student.id)) {
        setScannedStudents((prev) => [
          { ...student, scanTime: new Date() },
          ...prev,
        ]);
        toast({
          title: "Student Marked Present",
          description: `${student.name} has been marked as present.`,
        });
      } else {
        toast({
            variant: "default",
            title: "Already Present",
            description: `${student.name} has already been marked present.`,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Invalid Student ID",
        description: "This ID does not correspond to a valid student.",
      });
    }
  };
  
  const handleManualEntry = () => {
    if (!manualStudentId.trim()) {
        toast({
            variant: "destructive",
            title: "Invalid Input",
            description: "Please enter a student ID.",
        });
        return;
    }
    handleMarkPresent(manualStudentId.trim().toUpperCase());
    setManualStudentId("");
  };


  const handleRowClick = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };
  
  const handleMarkAbsent = async () => {
    setIsMarkingAbsent(true);
    const presentIds = new Set(scannedStudents.map(s => s.id));
    const absentStudents = STUDENTS.filter(student => !presentIds.has(student.id));

    if (absentStudents.length === 0) {
        toast({
            title: "All students are present!",
            description: "No students to mark as absent."
        });
        setIsMarkingAbsent(false);
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await handleMarkAbsentees({ absentStudents, date: today });
    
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

  const handleExportToExcel = () => {
    const presentStudentMap = new Map(scannedStudents.map(s => [s.id, s]));
    
    const reportData = STUDENTS.map(student => {
      const presentStudent = presentStudentMap.get(student.id);
      return {
        'Student ID': student.id,
        'Student Name': student.name,
        'Status': presentStudent ? 'Present' : 'Absent',
        'Scan Time': presentStudent ? format(presentStudent.scanTime, 'p') : 'N/A',
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    
    // Set column widths
    worksheet['!cols'] = [
        { wch: 15 }, // Student ID
        { wch: 25 }, // Student Name
        { wch: 10 }, // Status
        { wch: 15 }, // Scan Time
    ];

    const today = format(new Date(), 'yyyy-MM-dd');
    XLSX.writeFile(workbook, `attendance-report-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: "The attendance report has been downloaded."
    })
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Today's Attendance</CardTitle>
              <CardDescription>{format(new Date(), "EEEE, MMMM do, yyyy")}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handleMarkAbsent} disabled={isMarkingAbsent}>
                    {isMarkingAbsent ? <Loader2 className="animate-spin" /> : <UserX />}
                    Mark Absentees
                </Button>
                 <Button variant="outline" onClick={handleExportToExcel}>
                    <FileSpreadsheet />
                    Export to Excel
                </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex w-full items-center space-x-2">
                <Input
                    type="text"
                    placeholder="Enter Student ID manually (e.g., S001)"
                    value={manualStudentId}
                    onChange={(e) => setManualStudentId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualEntry()}
                />
                <Button onClick={handleManualEntry}>
                    <User className="mr-2"/>
                    Mark Present
                </Button>
              </div>
            </div>
            <div className="w-full">
              <h3 className="mb-4 text-lg font-medium">
                Present Students ({scannedStudents.length}/{STUDENTS.length})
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
