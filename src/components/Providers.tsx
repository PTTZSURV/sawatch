
'use client';

import { UserProvider } from "@/contexts/UserContext";
import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { ToastProvider } from "@/hooks/use-toast";
import { Toaster } from "@/components/ui/toaster";
import { type ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
    return (
        <ToastProvider>
            <UserProvider>
                <CurrencyProvider>
                    {children}
                    <Toaster />
                </CurrencyProvider>
            </UserProvider>
        </ToastProvider>
    );
}
