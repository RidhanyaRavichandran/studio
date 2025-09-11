
"use client";

import { useState, useEffect } from "react";
import { addDays, format } from "date-fns";
import * as XLSX from "xlsx";
import { Calendar as CalendarIcon, Download, Loader2 } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { handleGenerateAttendanceReport } from "@/app/actions";
import { Label } from "./ui/label";
import { useStudentData } from "@/context/student-data-context";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ReportGenerator() {
  const { batches } = useStudentData();
  const [selectedBatchId, setSelectedBatchId] = useState<string>("");
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 89), // Approx 3 months
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (batches.length > 0 && !selectedBatchId) {
      setSelectedBatchId(batches[0].id);
    }
  }, [batches, selectedBatchId]);

  const generateReport = async (batchId: string) => {
    if (!date || !date.from || !date.to) {
        toast({
            variant: "destructive",
            title: "Invalid Date Range",
            description: "Please select a valid start and end date.",
        });
        return;
    }

    setIsLoading(true);

    const result = await handleGenerateAttendanceReport({
      batchId,
      startDate: format(date.from, "yyyy-MM-dd"),
      endDate: format(date.to, "yyyy-MM-dd"),
    });

    setIsLoading(false);

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Report Generation Failed",
        description: result.error,
      });
    } else if (result.reportData) {
      const studentData: { [studentId: string]: { [key: string]: string } } = {};
      const dateColumns = new Set<string>();
      
      const batchData = batches.find(b => b.id === batchId);
      const studentDetailsMap = new Map(batchData?.students.map(s => [s.id, s]));

      result.reportData.forEach(record => {
        dateColumns.add(record.Date);
        if (!studentData[record['Student ID']]) {
          const details = studentDetailsMap.get(record['Student ID']);
          studentData[record['Student ID']] = {
            'Student ID': record['Student ID'],
            'Student Name': record['Student Name'],
            'Email': details?.email || 'N/A',
            'Phone': details?.phone || 'N/A',
          };
        }
        studentData[record['Student ID']][record.Date] = record.Status;
      });

      const sortedDates = Array.from(dateColumns).sort();
      const pivotedData = Object.values(studentData);

      const batchName = batches.find(b => b.id === batchId)?.name || 'report';
      const reportFileName = `${batchName.replace(/\s+/g, '-')}-attendance-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      
      const worksheet = XLSX.utils.json_to_sheet(pivotedData, { header: ['Student ID', 'Student Name', 'Email', 'Phone', ...sortedDates] });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Report');
      
      const columnWidths = [
        { wch: 15 }, // Student ID
        { wch: 25 }, // Student Name
        { wch: 30 }, // Email
        { wch: 15 }, // Phone
        ...sortedDates.map(() => ({ wch: 12 })) // Dates
      ];
      worksheet['!cols'] = columnWidths;

      XLSX.writeFile(workbook, reportFileName);

      toast({
        title: "Report Generated",
        description: `The attendance report for ${batchName} has been downloaded.`,
      });
    }
  };

  return (
    <Card className="card-interactive">
      <CardHeader>
        <CardTitle>Attendance Report Generator</CardTitle>
        <CardDescription>
          Select a batch and a date range to generate a 3-month attendance report.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {batches.length > 0 && selectedBatchId ? (
          <Tabs value={selectedBatchId} onValueChange={setSelectedBatchId} className="w-full">
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-3">
              {batches.map((batch) => (
                <TabsTrigger key={batch.id} value={batch.id}>
                  {batch.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {batches.map((batch) => (
              <TabsContent key={batch.id} value={batch.id} className="mt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor={`date-range-${batch.id}`}>Date range</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          id={`date-range-${batch.id}`}
                          variant={"outline"}
                          className={cn(
                            "w-full justify-start text-left font-normal",
                            !date && "text-muted-foreground"
                          )}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {date?.from ? (
                            date.to ? (
                              <>
                                {format(date.from, "LLL dd, y")} -{" "}
                                {format(date.to, "LLL dd, y")}
                              </>
                            ) : (
                              format(date.from, "LLL dd, y")
                            )
                          ) : (
                            <span>Pick a date</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="range"
                          defaultMonth={date?.from}
                          selected={date}
                          onSelect={setDate}
                          numberOfMonths={2}
                        />
                      </PopoverContent>
                    </Popover>
                  </div>
                   <div className="grid gap-2 items-end">
                      <Button onClick={() => generateReport(batch.id)} disabled={isLoading} className="w-full md:w-auto button-interactive">
                        {isLoading ? (
                          <Loader2 className="animate-spin" />
                        ) : (
                          <Download />
                        )}
                        {isLoading ? "Generating..." : "Generate and Download"}
                      </Button>
                   </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          <div className="flex items-center justify-center h-40 rounded-lg border border-dashed text-muted-foreground">
             <p>No batches found. Please add a batch to generate reports.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
