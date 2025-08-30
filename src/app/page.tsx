import { AppLayout } from '@/components/app-layout';
import AttendanceTracker from '@/components/attendance-tracker';

export default function Home() {
  return (
    <AppLayout>
      <AttendanceTracker />
    </AppLayout>
  );
}
