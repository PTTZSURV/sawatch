
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';
import HomePage from './home/page';

export default function SplashPage() {
  const router = useRouter();
  const { user, isLoaded, isFirstLogin, isPhoneVerified, isAuthenticated } = useUser();

  useEffect(() => {
    if (isLoaded) {
      if (isAuthenticated && user) {
        if (isFirstLogin) {
          router.replace('/spin');
        } else if (!isPhoneVerified) {
          router.replace('/verify');
        } else {
          router.replace('/dashboard');
        }
      }
    }
  }, [isLoaded, isAuthenticated, user, isFirstLogin, isPhoneVerified, router]);

  if (!isLoaded) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <HomePage />;
  }

  // This will be shown briefly while redirecting for authenticated users
  return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mt-2">Redirecting...</p>
      </div>
  );
}
