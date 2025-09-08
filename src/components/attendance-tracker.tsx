
"use client";

import { useState, useEffect } from "react";
import { UserX, Loader2, FileSpreadsheet, User, Send, Mail } from "lucide-react";
import { format } from "date-fns";
import type { Student, ScannedStudent, Batch } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Input } from "./ui/input";
import * as XLSX from "xlsx";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "./ui/label";
import { useStudentData } from "@/context/student-data-context";


export default function AttendanceTracker() {
  const { batches } = useStudentData();
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotifying, setIsNotifying] = useState(false);
  const [manualStudentId, setManualStudentId] = useState("");
  const { toast } = useToast();
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || "");
  const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
    setCurrentDate(format(new Date(), "EEEE, MMMM do, yyyy"));
  }, []);

  const selectedBatch = batches.find(b => b.id === selectedBatchId);
  const studentsInBatch = selectedBatch ? selectedBatch.students : [];

  const handleBatchChange = (batchId: string) => {
    setSelectedBatchId(batchId);
    setScannedStudents([]); // Reset scanned students when batch changes
  };

  const handleMarkPresent = (studentId: string | undefined) => {
    if (!studentId) {
      toast({
        variant: "destructive",
        title: "Scan Failed",
        description: "Could not identify a valid student.",
      });
      return;
    }
    
    const student = studentsInBatch.find((s) => s.id === studentId);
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
        description: `This ID does not belong to a student in ${selectedBatch?.name || 'this batch'}.`,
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

  const getAbsentStudents = () => {
    if (!selectedBatch) return [];
    const presentIds = new Set(scannedStudents.map(s => s.id));
    return studentsInBatch.filter(student => !presentIds.has(student.id));
  };
  
  const handleSubmitAttendance = async () => {
    const absentStudents = getAbsentStudents();
    setIsSubmitting(true);

    if (absentStudents.length === 0 && scannedStudents.length > 0) {
        toast({
            title: "All students are present!",
            description: "No absentees to mark."
        });
        setIsSubmitting(false);
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await handleMarkAbsentees({ absentStudents, date: today, sendEmail: false });
    
    if (result.error) {
        toast({
            variant: "destructive",
            title: "An Error Occurred",
            description: result.error
        });
    } else {
        toast({
            title: "Attendance Submitted",
            description: result.message,
        });
    }
    setIsSubmitting(false);
  }

  const handleNotifyAbsentees = async () => {
    const absentStudents = getAbsentStudents();
    setIsNotifying(true);
     if (absentStudents.length === 0) {
        toast({
            title: "No one is absent",
            description: "All interns are present today."
        });
        setIsNotifying(false);
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await handleMarkAbsentees({ absentStudents, date: today, sendEmail: true, notificationOnly: true });

    if (result.error) {
        toast({
            variant: "destructive",
            title: "Failed to Send Emails",
            description: result.error,
        });
    } else {
        toast({
            title: "Notifications Sent",
            description: result.message,
        });
    }
    setIsNotifying(false);
  }


  const handleExportToExcel = () => {
    if (!selectedBatch) return;

    const presentStudentMap = new Map(scannedStudents.map(s => [s.id, s]));
    
    const reportData = studentsInBatch.map(student => {
      const presentStudent = presentStudentMap.get(student.id);
      return {
        'Student ID': student.id,
        'Student Name': student.name,
        'Email': student.email,
        'Phone': student.phone,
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
        { wch: 30 }, // Email
        { wch: 15 }, // Phone
        { wch: 10 }, // Status
        { wch: 15 }, // Scan Time
    ];

    const today = format(new Date(), 'yyyy-MM-dd');
    XLSX.writeFile(workbook, `attendance-report-${selectedBatch.name.replace(/\s+/g, '-')}-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: "The daily attendance report has been downloaded."
    })
  };

  const absentCount = studentsInBatch.length - scannedStudents.length;

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <Card className="card-interactive">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle>Today's Attendance</CardTitle>
              <CardDescription>{currentDate}</CardDescription>
            </div>
             <div className="flex items-center gap-2">
                 <Button variant="outline" onClick={handleExportToExcel} disabled={!selectedBatchId} className="button-interactive">
                    <FileSpreadsheet />
                    Export to Excel
                </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="batch-select">Select Batch</Label>
                    <Select onValueChange={handleBatchChange} defaultValue={selectedBatchId} disabled={batches.length === 0}>
                        <SelectTrigger id="batch-select">
                            <SelectValue placeholder="Select a batch" />
                        </SelectTrigger>
                        <SelectContent>
                            {batches.map((batch) => (
                            <SelectItem key={batch.id} value={batch.id}>
                                {batch.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="manual-entry">Manual Student Entry</Label>
                    <div className="flex w-full items-center space-x-2">
                        <Input
                            id="manual-entry"
                            type="text"
                            placeholder="Enter Student ID (e.g., S001)"
                            value={manualStudentId}
                            onChange={(e) => setManualStudentId(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleManualEntry()}
                             disabled={!selectedBatchId}
                        />
                        <Button onClick={handleManualEntry}  disabled={!selectedBatchId} className="button-interactive">
                            <User className="mr-2"/>
                            Mark Present
                        </Button>
                    </div>
                 </div>
            </div>
           
            {selectedBatchId ? (
                 <div className="w-full">
                    <h3 className="mb-4 text-lg font-medium">
                        Present Students for {selectedBatch?.name} ({scannedStudents.length}/{studentsInBatch.length})
                    </h3>
                    <AttendanceTable
                        scannedStudents={scannedStudents}
                        onRowClick={handleRowClick}
                    />
                    <div className="mt-6 flex items-center justify-end gap-4">
                        <Button onClick={handleNotifyAbsentees} disabled={isNotifying || !selectedBatchId || absentCount === 0} className="button-interactive" variant="outline">
                            {isNotifying ? <Loader2 className="animate-spin" /> : <Mail />}
                            Email Absentees ({absentCount})
                        </Button>
                        <Button onClick={handleSubmitAttendance} disabled={isSubmitting || !selectedBatchId} className="button-interactive">
                            {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                            Submit Attendance
                        </Button>
                    </div>
                    </div>
            ) : (
                <div className="flex items-center justify-center h-40 rounded-lg border border-dashed text-muted-foreground">
                    <p>Please select a batch to start taking attendance.</p>
                </div>
            )}
           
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
