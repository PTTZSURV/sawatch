
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';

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
      } else {
        router.replace('/home');
      }
    }
  }, [isLoaded, isAuthenticated, user, isFirstLogin, isPhoneVerified, router]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  );
}
