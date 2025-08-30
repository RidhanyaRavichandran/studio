
"use client";

import { useState, useEffect, useRef } from "react";
import { QrCode, UserX, Loader2, CameraOff } from "lucide-react";
import { format } from "date-fns";
import { STUDENTS, ALL_STUDENT_IDS } from "@/lib/mock-data";
import type { Student, ScannedStudent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AttendanceTable from "./attendance-table";
import StudentSummaryDialog from "./student-summary-dialog";
import { handleMarkAbsentees } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import jsQR from "jsqr";


export default function AttendanceTracker() {
  const [scannedStudents, setScannedStudents] = useState<ScannedStudent[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isMarkingAbsent, setIsMarkingAbsent] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  const handleScan = (code: string) => {
    const student = STUDENTS.find((s) => s.id === code);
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
            handleScan(code.data);
          }
        }
      }
      animationFrameId = requestAnimationFrame(tick);
    };

    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.addEventListener("loadeddata", () => {
             animationFrameId = requestAnimationFrame(tick);
          });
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


  const simulateScan = () => {
    const unScannedStudents = STUDENTS.filter(
      (s) => !scannedStudents.some((ss) => ss.id === s.id)
    );
    if (unScannedStudents.length === 0) {
      toast({
        title: "All students have been scanned.",
      });
      return;
    }
    const randomIndex = Math.floor(Math.random() * unScannedStudents.length);
    const newStudent = unScannedStudents[randomIndex];
    handleScan(newStudent.id)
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
            <div className="flex gap-2">
                <Button variant="outline" onClick={simulateScan}>
                    <QrCode className="mr-2 h-6 w-6" />
                    Simulate Scan
                </Button>
                <Button variant="outline" onClick={handleMarkAbsent} disabled={isMarkingAbsent}>
                    {isMarkingAbsent ? <Loader2 className="animate-spin" /> : <UserX />}
                    Mark Absentees
                </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-8 md:grid-cols-2">
            <div className="flex flex-col items-center justify-center gap-4">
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
              {hasCameraPermission === false && (
                <Alert variant="destructive">
                  <AlertTitle>Camera Access Required</AlertTitle>
                  <AlertDescription>
                    Please allow camera access in your browser settings to use this feature.
                  </AlertDescription>
                </Alert>
              )}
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
