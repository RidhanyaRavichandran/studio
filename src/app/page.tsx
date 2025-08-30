
'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

// This is a temporary solution to redirect to the login page.
// In a real application, you would have a proper authentication flow.
export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/login');
  }, [router]);

  return null; 
}
