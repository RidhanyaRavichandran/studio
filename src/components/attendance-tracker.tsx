
"use client";

import { useState, useEffect } from "react";
import { FileSpreadsheet, Loader2, Mail, Send } from "lucide-react";
import { format } from "date-fns";
import * as XLSX from "xlsx";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useStudentData } from "@/context/student-data-context";
import { handleMarkAbsentees } from "@/app/actions";
import type { Student, Batch, AttendanceStatus } from "@/lib/types";
import StudentAttendanceList from "./student-attendance-list";
import StudentSummaryDialog from "./student-summary-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";


export default function AttendanceTracker() {
  const { batches } = useStudentData();
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotifying, setIsNotifying] = useState(false);

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  useEffect(() => {
    setCurrentDate(format(new Date(), "EEEE, MMMM do, yyyy"));
    if (batches.length > 0 && !selectedBatchId) {
      setSelectedBatchId(batches[0].id);
    }
  }, [batches, selectedBatchId]);

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);

  useEffect(() => {
    if (selectedBatch) {
      const initialAttendance: Record<string, AttendanceStatus> = {};
      selectedBatch.students.forEach(student => {
        initialAttendance[student.id] = 'Unmarked';
      });
      setAttendance(initialAttendance);
    }
  }, [selectedBatch]);

  const handleExportToExcel = () => {
    if (!selectedBatch) return;

    const reportData = selectedBatch.students.map(student => {
      return {
        'Student ID': student.id,
        'Student Name': student.name,
        'Email': student.email,
        'Phone': student.phone,
        'Status': attendance[student.id] || 'Unmarked',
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
    XLSX.writeFile(workbook, `daily-attendance-report-${selectedBatch.name.replace(/\s+/g, '-')}-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: `The daily attendance report for ${selectedBatch.name} has been downloaded.`
    })
  };
  
  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendance(prev => ({
        ...prev,
        [studentId]: status
    }));
  };

  const handleRowClick = (student: Student) => {
    setSelectedStudent(student);
    setIsDialogOpen(true);
  };
  
  const getAbsentStudents = () => {
    if (!selectedBatch) return [];
    return selectedBatch.students.filter(student => attendance[student.id] === 'Absent');
  };

  const getPresentStudents = () => {
    if (!selectedBatch) return [];
    return selectedBatch.students.filter(student => attendance[student.id] === 'Present');
  };

  const handleSubmitAttendance = async () => {
    if (!selectedBatch) return;

    const absentStudents = getAbsentStudents();
    setIsSubmitting(true);
    
    const unmarkedStudents = selectedBatch.students.filter(student => attendance[student.id] === 'Unmarked');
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
  };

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
                  Export Today's Sheet
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-8">
            {batches.length > 0 && selectedBatchId ? (
              <div>
                <Select value={selectedBatchId} onValueChange={setSelectedBatchId}>
                  <SelectTrigger className="w-full md:w-1/3 mb-4">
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
                
                {selectedBatch && (
                   <div className="w-full mt-4">
                    <h3 className="mb-4 text-lg font-medium">
                        Mark Attendance (Present: {presentCount} | Absent: {absentCount})
                    </h3>
                    <StudentAttendanceList
                        students={selectedBatch.students}
                        attendance={attendance}
                        onStatusChange={handleStatusChange}
                        onRowClick={handleRowClick}
                    />
                    <div className="mt-6 flex items-center justify-end gap-4">
                        <Button onClick={handleNotifyAbsentees} disabled={isNotifying || absentCount === 0} className="button-interactive" variant="outline">
                            {isNotifying ? <Loader2 className="animate-spin" /> : <Mail />}
                            Email Absentees ({absentCount})
                        </Button>
                        <Button onClick={handleSubmitAttendance} disabled={isSubmitting} className="button-interactive">
                            {isSubmitting ? <Loader2 className="animate-spin" /> : <Send />}
                            Submit Attendance
                        </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-40 rounded-lg border border-dashed text-muted-foreground">
                <p>No batches found. Please add a batch in the Intern Maintenance page.</p>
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
