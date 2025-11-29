
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';

export default function SplashPage() {
  const router = useRouter();
  const { isLoaded, isAuthenticated } = useUser();

  useEffect(() => {
    if (isLoaded) {
      if (isAuthenticated) {
        router.replace('/dashboard');
      } else {
        router.replace('/home');
      }
    }
  }, [isLoaded, isAuthenticated, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
