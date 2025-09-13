
"use client";

import { useState, useEffect, useCallback } from "react";
import { FileSpreadsheet, Loader2, Mail, Send, Trash2 } from "lucide-react";
import { format } from "date-fns";
import * as XLSX from "xlsx";
import Link from 'next/link';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useInternData } from "@/context/intern-data-context";
import { handleMarkAbsentees } from "@/app/actions";
import type { Intern, Batch, ScannedIntern } from "@/lib/types";
import InternSummaryDialog from "./intern-summary-dialog";


interface QRScannerAttendanceProps {
    scannedInterns: ScannedIntern[];
    setScannedInterns: React.Dispatch<React.SetStateAction<ScannedIntern[]>>;
}

export default function QRScannerAttendance({ scannedInterns, setScannedInterns }: QRScannerAttendanceProps) {
  const { batches } = useInternData();
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState<string>(batches[0]?.id || "");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNotifying, setIsNotifying] = useState(false);

  const [selectedIntern, setSelectedIntern] = useState<Intern | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  useEffect(() => {
    setCurrentDate(format(new Date(), "EEEE, MMMM do, yyyy"));
    if (batches.length > 0 && !selectedBatchId) {
      setSelectedBatchId(batches[0].id);
    }
  }, [batches, selectedBatchId]);

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);

  const handleExportToExcel = () => {
    if (!selectedBatch) return;

    const presentInternIds = new Set(scannedInterns.map(i => i.id));
    const reportData = selectedBatch.interns.map(intern => {
      return {
        'Intern ID': intern.id,
        'Intern Name': intern.name,
        'Email': intern.email,
        'Phone': intern.phone,
        'Status': presentInternIds.has(intern.id) ? 'Present' : 'Absent',
        'Scanned At': scannedInterns.find(i => i.id === intern.id)?.scanTime.toLocaleTimeString() || 'N/A'
      };
    });
    
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance');
    
    worksheet['!cols'] = [
        { wch: 15 }, // Intern ID
        { wch: 25 }, // Intern Name
        { wch: 30 }, // Email
        { wch: 15 }, // Phone
        { wch: 10 }, // Status
        { wch: 15 }, // Scanned At
    ];

    const today = format(new Date(), 'yyyy-MM-dd');
    XLSX.writeFile(workbook, `qr-attendance-report-${selectedBatch.name.replace(/\s+/g, '-')}-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: `The QR attendance report for ${selectedBatch.name} has been downloaded.`
    })
  };
  
  const handleRowClick = (intern: Intern) => {
    setSelectedIntern(intern);
setIsDialogOpen(true);
  };

  const getAbsentInterns = useCallback(() => {
    if (!selectedBatch) return [];
    const presentInternIds = new Set(scannedInterns.filter(si => si.batchId === selectedBatch.id).map(i => i.id));
    return selectedBatch.interns.filter(intern => !presentInternIds.has(intern.id));
  }, [selectedBatch, scannedInterns]);


  const handleNotifyAbsentees = async () => {
    const absentInterns = getAbsentInterns();
    setIsNotifying(true);
     if (absentInterns.length === 0) {
        toast({
            title: "No one is absent",
            description: "All interns in this batch are present."
        });
        setIsNotifying(false);
        return;
    }

    const today = new Date().toISOString().split('T')[0];
    const result = await handleMarkAbsentees({ absentInterns, date: today, sendEmail: true, notificationOnly: true });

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
  
  const handleRemoveIntern = (internId: string) => {
    setScannedInterns(prev => prev.filter(intern => intern.id !== internId));
  }

  const absentCount = getAbsentInterns().length;
  const presentCount = scannedInterns.filter(si => si.batchId === selectedBatchId).length;

  return (
    <>
      <div className="grid grid-cols-1 gap-6">
        <Card className="card-interactive">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle>QR Code Attendance</CardTitle>
              <CardDescription>{currentDate}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild className="button-interactive">
                  <Link href="/scanner">Go to Scanner</Link>
              </Button>
              <Button variant="outline" onClick={handleExportToExcel} disabled={!selectedBatchId} className="button-interactive">
                  <FileSpreadsheet />
                  Export Sheet
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-8">
            {batches.length > 0 ? (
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
                        Attendance Status (Present: {presentCount} | Absent: {absentCount})
                    </h3>
                    <div className="rounded-lg border max-h-[500px] overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Intern</TableHead>
                                    <TableHead>Scan Time</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {presentCount === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">No interns scanned for this batch yet.</TableCell>
                                    </TableRow>
                                ) : (
                                    scannedInterns.filter(si => si.batchId === selectedBatchId).map(intern => (
                                        <TableRow key={intern.id} className="table-row-interactive">
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <span className="relative flex h-3 w-3">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                                                    </span>
                                                    <span>Present</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium cursor-pointer hover:underline" onClick={() => handleRowClick(intern)}>{intern.name}</div>
                                                <div className="text-sm text-muted-foreground">{intern.id}</div>
                                            </TableCell>
                                            <TableCell>{format(intern.scanTime, 'p')}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="destructive" size="sm" onClick={() => handleRemoveIntern(intern.id)}>
                                                    <Trash2 className="h-4 w-4 mr-2" />
                                                    Remove
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-4">
                        <Button onClick={handleNotifyAbsentees} disabled={isNotifying || absentCount === 0} className="button-interactive" variant="outline">
                            {isNotifying ? <Loader2 className="animate-spin" /> : <Mail />}
                            Email Absentees ({absentCount})
                        </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-40 rounded-lg border border-dashed text-muted-foreground">
                <p>No intern data found. Go to the Interns page to add batches and interns.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {selectedIntern && (
        <InternSummaryDialog
          intern={selectedIntern}
          isOpen={isDialogOpen}
          setIsOpen={setIsDialogOpen}
        />
      )}
    </>
  );
}
