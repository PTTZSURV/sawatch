

'use client';

import { Toaster } from "@/components/ui/toaster";
import { UserProvider } from '@/contexts/UserContext';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ToastProvider } from '@/hooks/use-toast';
import { type ReactNode } from "react";
import { CurrencyProvider } from "@/contexts/CurrencyContext";

export function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <FirebaseClientProvider>
        <UserProvider>
          <ToastProvider>
            <CurrencyProvider>
              {children}
              <Toaster />
            </CurrencyProvider>
          </ToastProvider>
        </UserProvider>
    </FirebaseClientProvider>
  );
}

