
"use client";

import { useState, useEffect } from "react";
import { FileSpreadsheet } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from "xlsx";
import { useStudentData } from "@/context/student-data-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BatchAttendance from "./batch-attendance";

export default function AttendanceTracker() {
  const { batches } = useStudentData();
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState("");
  const [selectedTab, setSelectedTab] = useState("");

  useEffect(() => {
    setCurrentDate(format(new Date(), "EEEE, MMMM do, yyyy"));
    if (batches.length > 0) {
      setSelectedTab(batches[0].id);
    }
  }, [batches]);


  const handleExportToExcel = () => {
    const batchToExport = batches.find(b => b.id === selectedTab);
    if (!batchToExport) return;

    // This is a placeholder as attendance state is now in BatchAttendance
    // A more robust solution would involve lifting state up or using context
    const reportData = batchToExport.students.map(student => {
      return {
        'Student ID': student.id,
        'Student Name': student.name,
        'Email': student.email,
        'Phone': student.phone,
        'Status': 'Unmarked', // Placeholder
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
    XLSX.writeFile(workbook, `daily-attendance-report-${batchToExport.name.replace(/\s+/g, '-')}-${today}.xlsx`);

    toast({
        title: "Export Successful",
        description: `The daily attendance report for ${batchToExport.name} has been downloaded.`
    })
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div className="flex-1">
            <CardTitle>Today's Attendance</CardTitle>
            <CardDescription>{currentDate}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
              <Button variant="outline" onClick={handleExportToExcel} disabled={!selectedTab} className="button-interactive">
                  <FileSpreadsheet />
                  Export Today's Sheet
              </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-8">
          {batches.length > 0 && selectedTab ? (
             <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
              <TabsList className="grid w-full grid-cols-1 md:grid-cols-3">
                {batches.map((batch) => (
                  <TabsTrigger key={batch.id} value={batch.id}>
                    {batch.name}
                  </TabsTrigger>
                ))}
              </TabsList>
              {batches.map((batch) => (
                <TabsContent key={batch.id} value={batch.id}>
                  <BatchAttendance batch={batch} />
                </TabsContent>
              ))}
            </Tabs>
          ) : (
             <div className="flex items-center justify-center h-40 rounded-lg border border-dashed text-muted-foreground">
                <p>No batches found. Please add a batch in the Intern Maintenance page.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
