
"use client";

import { useState, useEffect, useRef } from "react";
import { UserX, Loader2, CameraOff, QrCode, FileSpreadsheet, User } from "lucide-react";
import { format } from "date-fns";
import jsQR from "jsqr";
import { STUDENTS } from "@/lib/mock-data";
import type { Student, ScannedStudent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Input } from "./ui/input";
import * as XLSX from "xlsx";


export default function AttendanceTracker() {
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMarkingAbsent, setIsMarkingAbsent] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [manualStudentId, setManualStudentId] = useState("");
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const { toast } = useToast();

  const handleScanResult = (studentId: string | undefined) => {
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
          title: "Student Scanned",
          description: `${student.name} has been marked as present.`,
        });
      } else {
        toast({
            variant: "default",
            title: "Already Scanned",
            description: `${student.name} has already been scanned.`,
        });
      }
    } else {
      toast({
        variant: "destructive",
        title: "Invalid QR Code",
        description: "This QR code does not correspond to a valid student.",
      });
    }
  };
  
  const tick = () => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');

        if(context){
            canvas.height = video.videoHeight;
            canvas.width = video.videoWidth;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });
            if (code) {
                handleScanResult(code.data);
                // To avoid multiple scans of the same code, we can add a small delay
                // or stop scanning after a successful scan. For this app, we'll let the
                // existing logic prevent re-adding the same student.
            }
        }
    }
    requestRef.current = requestAnimationFrame(tick);
  };
  
  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        requestRef.current = requestAnimationFrame(tick);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
    return () => {
        if(requestRef.current){
            cancelAnimationFrame(requestRef.current);
        }
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  }, [toast]);

  const handleManualEntry = () => {
    if (!manualStudentId.trim()) {
        toast({
            variant: "destructive",
            title: "Invalid Input",
            description: "Please enter a student ID.",
        });
        return;
    }
    handleScanResult(manualStudentId.trim().toUpperCase());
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
          <CardContent className="grid gap-8 md:grid-cols-2">
            <div className="flex flex-col gap-4">
               <div className="w-full aspect-video bg-muted rounded-md flex items-center justify-center relative overflow-hidden">
                <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
                <canvas ref={canvasRef} className="hidden" />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent pointer-events-none">
                    <div className="w-64 h-64 border-4 border-primary/50 rounded-lg border-dashed" />
                    <div className="mt-4 text-center p-2 rounded-md bg-background/80">
                        <p className="font-semibold text-primary flex items-center gap-2"><QrCode /> Point camera at a student's QR code</p>
                    </div>
                </div>

                {hasCameraPermission === false && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
                    <CameraOff className="h-12 w-12 text-muted-foreground" />
                    <p className="text-muted-foreground mt-2">Camera not available</p>
                  </div>
                )}
                 {hasCameraPermission === null && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
                    <Loader2 className="h-12 w-12 text-muted-foreground animate-spin" />
                    <p className="text-muted-foreground mt-2">Accessing camera...</p>
                  </div>
                )}
              </div>

              {hasCameraPermission === false && (
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access in your browser settings to use this feature.
                  </AlertDescription>
                </Alert>
              )}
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
