
"use client";

import { useState, useEffect } from "react";
import { UserX, Loader2, FileSpreadsheet, Send, Mail } from "lucide-react";
import { format } from "date-fns";
import type { Student, AttendanceStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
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
import StudentAttendanceList from "./student-attendance-list";

export default function AttendanceTracker() {
  const { batches } = useStudentData();
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotifying, setIsNotifying] = useState(false);
  const { toast } = useToast();
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [currentDate, setCurrentDate] = useState("");
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    setCurrentDate(format(new Date(), "EEEE, MMMM do, yyyy"));
    if (batches.length > 0 && !selectedBatchId) {
      setSelectedBatchId(batches[0].id);
    }
  }, [batches, selectedBatchId]);

  const selectedBatch = batches.find(b => b.id === selectedBatchId);
  const studentsInBatch = selectedBatch ? selectedBatch.students : [];

  useEffect(() => {
    const newAttendance: Record<string, AttendanceStatus> = {};
    if (selectedBatch) {
        studentsInBatch.forEach(student => {
            newAttendance[student.id] = 'Unmarked';
        });
    }
    setAttendance(newAttendance);
  }, [selectedBatchId, selectedBatch, studentsInBatch]);

  const handleBatchChange = (batchId: string) => {
    setSelectedBatchId(batchId);
  };

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({
        ...prev,
        [studentId]: status
    }));
  }

  const handleRowClick = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };
  
  const getAbsentStudents = () => {
    return studentsInBatch.filter(student => attendance[student.id] === 'Absent');
  }

  const getPresentStudents = () => {
    return studentsInBatch.filter(student => attendance[student.id] === 'Present');
  }

  const handleSubmitAttendance = async () => {
    const absentStudents = getAbsentStudents();
    setIsSubmitting(true);
    
    const unmarkedStudents = studentsInBatch.filter(student => attendance[student.id] === 'Unmarked');
    if (unmarkedStudents.length > 0) {
        toast({
            variant: "destructive",
            title: "Incomplete Attendance",
            description: `Please mark attendance for all ${unmarkedStudents.length} remaining intern(s).`
        });
        setIsSubmitting(false);
        return;
    }

    if (absentStudents.length === 0 && getPresentStudents().length > 0) {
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
            description: "All interns are present today or unmarked."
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

    const reportData = studentsInBatch.map(student => {
      const status = attendance[student.id];
      return {
        'Student ID': student.id,
        'Student Name': student.name,
        'Email': student.email,
        'Phone': student.phone,
        'Status': status === 'Unmarked' ? 'Absent' : status, // Treat unmarked as absent for export
      };
    });

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    
    worksheet['!cols'] = [
        { wch: 15 }, // Student ID
        { wch: 25 }, // Student Name
        { wch: 30 }, // Email
        { wch: 15 }, // Phone
        { wch: 10 }, // Status
    ];

    const today = format(new Date(), 'yyyy-MM-dd');
    XLSX.writeFile(workbook, `attendance-report-${selectedBatch.name.replace(/\s+/g, '-')}-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: "The daily attendance report has been downloaded."
    })
  };
  
  const absentCount = getAbsentStudents().length;
  const presentCount = getPresentStudents().length;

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
             <div className="grid gap-2 md:w-1/2">
                <Label htmlFor="batch-select">Select Batch</Label>
                <Select onValueChange={handleBatchChange} value={selectedBatchId} disabled={batches.length === 0}>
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
           
            {selectedBatchId ? (
                 <div className="w-full">
                    <h3 className="mb-4 text-lg font-medium">
                        Mark Attendance for {selectedBatch?.name} (Present: {presentCount} | Absent: {absentCount})
                    </h3>
                    <StudentAttendanceList
                        students={studentsInBatch}
                        attendance={attendance}
                        onStatusChange={handleStatusChange}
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
