
'use client';

import { type ReactNode } from 'react';
import { FirebaseProvider } from '@/firebase';
import { UserProvider } from "@/contexts/UserContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ToastProvider } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <FirebaseProvider>
        <ToastProvider>
            <UserProvider>
                <CurrencyProvider>
                    {children}
                    <Toaster />
                </CurrencyProvider>
            </UserProvider>
        </ToastProvider>
    </FirebaseProvider>
  );
}
