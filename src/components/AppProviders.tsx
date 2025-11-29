
'use client';

import { FirebaseClientProvider } from '@/firebase/client-provider';
import { type ReactNode } from "react";
import { Providers } from './Providers';

export function AppProviders({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <FirebaseClientProvider>
      <Providers>
        {children}
      </Providers>
    </FirebaseClientProvider>
  );
}
