
"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import jsQR from 'jsqr';
import { useInternData } from '@/context/intern-data-context';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AttendanceTable from './attendance-table';
import type { Intern, ScannedIntern } from '@/lib/types';

export default function QRScanner() {
  const { batches, scannedInterns, setScannedInterns } = useInternData();
  const { toast } = useToast();
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [lastScannedId, setLastScannedId] = useState<string | null>(null);

  // This effect handles setting up and tearing down the camera stream.
  useEffect(() => {
    let stream: MediaStream | null = null;
    
    const getCameraPermission = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        setHasCameraPermission(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings.',
        });
      }
    };
    
    getCameraPermission();

    // Cleanup function to stop the camera stream when the component unmounts.
    return () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
    };
  }, [toast]);
  
  const scanQRCode = useCallback(() => {
    if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        
        if (ctx) {
          canvas.height = video.videoHeight;
          canvas.width = video.videoWidth;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert',
          });

          if (code) {
            try {
              const data = JSON.parse(code.data);
              if (data.internId && data.batchId && data.name) {
                // Prevent re-scanning the same person immediately
                if (data.internId !== lastScannedId) {
                  setLastScannedId(data.internId);

                  const isAlreadyScanned = scannedInterns.some(s => s.id === data.internId);
                  if (!isAlreadyScanned) {
                    const internBatch = batches.find(b => b.id === data.batchId);
                    const internExists = internBatch?.interns.some(s => s.id === data.internId);

                    if (internExists) {
                      const newScannedIntern: ScannedIntern = {
                        id: data.internId,
                        batchId: data.batchId,
                        name: data.name,
                        email: internBatch?.interns.find(s=> s.id === data.internId)?.email || "",
                        phone: internBatch?.interns.find(s=> s.id === data.internId)?.phone || "",
                        scanTime: new Date(),
                      };
                      setScannedInterns(prev => [newScannedIntern, ...prev]);
                      toast({
                        title: 'Attendance Marked',
                        description: `${data.name} has been marked present.`,
                      });
                    } else {
                       toast({ variant: 'destructive', title: 'Invalid Intern', description: 'This intern is not in the selected batch.' });
                    }
                  } else {
                     toast({ variant: 'default', title: 'Already Scanned', description: `${data.name} has already been marked present.`});
                  }
                  // Clear last scanned after a delay to allow moving to next person
                  setTimeout(() => setLastScannedId(null), 3000);
                }
              }
            } catch (error) {
              // This can happen if the QR code is not valid JSON, so we can ignore it.
            }
          }
        }
      }
  }, [batches, lastScannedId, scannedInterns, setScannedInterns, toast]);


  // This effect runs the scanning loop.
  useEffect(() => {
    let animationFrameId: number;

    const tick = () => {
      scanQRCode();
      animationFrameId = requestAnimationFrame(tick);
    };

    if (hasCameraPermission) {
      animationFrameId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [hasCameraPermission, scanQRCode]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="card-interactive">
        <CardHeader>
          <CardTitle>QR Code Scanner</CardTitle>
          <CardDescription>Point an intern's QR code at the camera to mark their attendance.</CardDescription>
        </CardHeader>
        <CardContent>
          {hasCameraPermission === null && <p>Requesting camera permission...</p>}
          {hasCameraPermission === false && (
            <Alert variant="destructive">
              <AlertTitle>Camera Access Required</AlertTitle>
              <AlertDescription>
                Please allow camera access in your browser to use this feature.
              </AlertDescription>
            </Alert>
          )}
          <div className="relative aspect-video bg-muted rounded-lg overflow-hidden border">
            <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
            <canvas ref={canvasRef} className="hidden" />
            <div className="absolute inset-0 border-4 border-primary/50 rounded-lg pointer-events-none animate-pulse-primary"></div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Scanned Interns ({scannedInterns.length})</CardTitle>
          <CardDescription>Interns who have been marked present today.</CardDescription>
        </CardHeader>
        <CardContent>
          <AttendanceTable scannedInterns={scannedInterns} onRowClick={() => {}} />
           <Button className="w-full mt-4" onClick={() => router.push('/dashboard')}>
            View Full Attendance Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
