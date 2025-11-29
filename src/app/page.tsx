
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';
import HomePage from './home/page';

export default function SplashPage() {
  const router = useRouter();
  const { user, isUserLoading, isFirstLogin, isPhoneVerified, isAuthenticated } = useUser();

  useEffect(() => {
    if (!isUserLoading) {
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
  }, [isUserLoading, isAuthenticated, user, isFirstLogin, isPhoneVerified, router]);

  // While checking auth state, show a global loader.
  if (isUserLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // If the user is not authenticated, show the public-facing home page.
  if (!isAuthenticated) {
    return <HomePage />;
  }

  // If authenticated, but still processing logic, show a loader.
  // This prevents content flashing before a redirect.
  return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="mt-2">Redirecting...</p>
      </div>
  );
}
