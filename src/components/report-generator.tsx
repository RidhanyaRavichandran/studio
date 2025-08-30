
"use client";

import { useState } from "react";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { STUDENTS_DATA } from "@/lib/mock-data";
import { useToast } from "@/hooks/use-toast";
import { handleGenerateAttendanceReport } from "@/app/actions";
import { Label } from "./ui/label";

export default function ReportGenerator() {
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [date, setDate] = useState<DateRange | undefined>({
    from: new Date(),
    to: addDays(new Date(), 89), // Approx 3 months
  });
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const generateReport = async () => {
    if (!selectedBatch) {
      toast({
        variant: "destructive",
        title: "No Batch Selected",
        description: "Please select a batch to generate a report.",
      });
      return;
    }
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
      batchId: selectedBatch,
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
      const batchName = STUDENTS_DATA.find(b => b.id === selectedBatch)?.name || 'report';
      const reportFileName = `${batchName.replace(/\s+/g, '-')}-attendance-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
      
      const worksheet = XLSX.utils.json_to_sheet(result.reportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Report');
      
      worksheet['!cols'] = [
        { wch: 25 }, // Student Name
        { wch: 15 }, // Student ID
        { wch: 15 }, // Date
        { wch: 10 }, // Status
      ];

      XLSX.writeFile(workbook, reportFileName);

      toast({
        title: "Report Generated",
        description: `The attendance report for ${batchName} has been downloaded.`,
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Attendance Report Generator</CardTitle>
        <CardDescription>
          Select a batch and a date range to generate a 3-month attendance
          report.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
                 <Label htmlFor="batch-select">Batch</Label>
                <Select onValueChange={setSelectedBatch}>
                <SelectTrigger id="batch-select">
                    <SelectValue placeholder="Select a batch" />
                </SelectTrigger>
                <SelectContent>
                    {STUDENTS_DATA.map((batch) => (
                    <SelectItem key={batch.id} value={batch.id}>
                        {batch.name}
                    </SelectItem>
                    ))}
                </SelectContent>
                </Select>
            </div>
            <div className="grid gap-2">
                 <Label htmlFor="date-range">Date range</Label>
                 <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        id="date-range"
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
        </div>

        <Button onClick={generateReport} disabled={isLoading} className="w-full md:w-auto">
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Download />
          )}
          {isLoading ? "Generating..." : "Generate and Download Report"}
        </Button>
      </CardContent>
    </Card>
  );
}
