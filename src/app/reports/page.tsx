
import { AppLayout } from '@/components/app-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function ReportsPage() {
  return (
    <AppLayout>
        <Card>
            <CardHeader>
                <CardTitle>Reports</CardTitle>
                <CardDescription>View and generate reports.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg">
                    <FileText className="w-16 h-16 text-muted-foreground" />
                    <p className="mt-4 text-muted-foreground">
                        Reporting features are coming soon.
                    </p>
                </div>
            </CardContent>
        </Card>
    </AppLayout>
  );
}
