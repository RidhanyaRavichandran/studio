
"use client";

import { useState, useEffect, useRef } from "react";
import { QrCode, UserX, Loader2, CameraOff, Camera, User, ScanFace, FileSpreadsheet } from "lucide-react";
import { format } from "date-fns";
import { STUDENTS, ALL_STUDENT_IDS } from "@/lib/mock-data";
import type { Student, ScannedStudent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees, handleRecognizeFace } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import jsQR from "jsqr";
import { Input } from "./ui/input";
import * as XLSX from "xlsx";


export default function AttendanceTracker() {
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMarkingAbsent, setIsMarkingAbsent] = useState(false);
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [manualStudentId, setManualStudentId] = useState("");
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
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
        title: "Invalid ID or QR Code",
        description: "This does not correspond to a valid student.",
      });
    }
  };
  
  const handleQrScan = (code: string) => {
    handleScanResult(code);
  }

  const handleFaceScan = async () => {
    if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const photoDataUri = canvas.toDataURL('image/jpeg');

            setIsRecognizing(true);
            const result = await handleRecognizeFace({ photoDataUri });
            setIsRecognizing(false);
            
            if (result.error) {
                 toast({
                    variant: "destructive",
                    title: "Face Recognition Error",
                    description: result.error,
                });
            } else {
                handleScanResult(result.studentId);
            }
        }
    }
  }

  useEffect(() => {
    let animationFrameId: number;

    const tick = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (ctx) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (code) {
            handleQrScan(code.data);
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          // QR scanning is disabled by default to prefer face scanning
          // videoRef.current.addEventListener("loadeddata", () => {
          //    animationFrameId = requestAnimationFrame(tick);
          // });
        }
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
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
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
              <Button onClick={handleFaceScan} disabled={isRecognizing || hasCameraPermission !== true}>
                  {isRecognizing ? <Loader2 className="animate-spin"/> : <ScanFace />}
                  Scan Face
              </Button>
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
