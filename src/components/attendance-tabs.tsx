
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AttendanceTracker from "./attendance-tracker";
import QRScannerAttendance from "./qr-scanner-attendance";
import { useInternData } from "@/context/intern-data-context";

export default function AttendanceTabs() {
    const { scannedInterns, setScannedInterns } = useInternData();

    return (
        <Tabs defaultValue="qr" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="qr">QR Code Attendance</TabsTrigger>
                <TabsTrigger value="manual">Manual Check-in</TabsTrigger>
            </TabsList>
            <TabsContent value="qr">
                <QRScannerAttendance scannedInterns={scannedInterns} setScannedInterns={setScannedInterns} />
            </TabsContent>
            <TabsContent value="manual">
                <AttendanceTracker />
            </TabsContent>
        </Tabs>
    );
}
