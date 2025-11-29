
'use client';

import { Toaster } from "@/components/ui/toaster";
import { UserProvider } from '@/contexts/UserContext';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ToastProvider } from '@/hooks/use-toast.tsx';

export function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FirebaseClientProvider>
      <ToastProvider>
        <UserProvider>
          {children}
          <Toaster />
        </UserProvider>
      </ToastProvider>
    </FirebaseClientProvider>
  );
}
