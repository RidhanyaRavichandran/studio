
import { AppLayout } from '@/components/app-layout';
import AttendanceTabs from '@/components/attendance-tabs';

export default function DashboardPage() {
  return (
    <AppLayout>
      <AttendanceTabs />
    </AppLayout>
  );
}
