
"use client";

import { useState, useEffect } from "react";
import { Mail, Loader2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { handleMarkAbsentees } from "@/app/actions";
import StudentAttendanceList from "./student-attendance-list";
import StudentSummaryDialog from "./student-summary-dialog";
import { Button } from "@/components/ui/button";
import type { Student, Batch, AttendanceStatus } from "@/lib/types";

interface BatchAttendanceProps {
  batch: Batch;
}

export default function BatchAttendance({ batch }: BatchAttendanceProps) {
  const { toast } = useToast();
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotifying, setIsNotifying] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const initialAttendance: Record<string, AttendanceStatus> = {};
    batch.students.forEach(student => {
      initialAttendance[student.id] = 'Unmarked';
    });
    setAttendance(initialAttendance);
  }, [batch]);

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
    return batch.students.filter(student => attendance[student.id] === 'Absent');
  };

  const getPresentStudents = () => {
    return batch.students.filter(student => attendance[student.id] === 'Present');
  };

  const handleSubmitAttendance = async () => {
    const absentStudents = getAbsentStudents();
    setIsSubmitting(true);
    
    const unmarkedStudents = batch.students.filter(student => attendance[student.id] === 'Unmarked');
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
      <div className="w-full mt-4">
        <h3 className="mb-4 text-lg font-medium">
            Mark Attendance (Present: {presentCount} | Absent: {absentCount})
        </h3>
        <StudentAttendanceList
            students={batch.students}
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
      {selectedStudent && (
        <StudentSummaryDialog
          student={selectedStudent}
          isOpen={isDialogOpen}
          setIsOpen={setIsDialogOpen}
        />
      )}
    </>
  )
}
