
'use client';
import { useMemo, type ReactNode } from 'react';
import { initializeFirebase } from './index';
import { FirebaseProvider } from './provider';

/**
 * @deprecated This component is part of a previous, incorrect implementation.
 * It is no longer used and can be removed in a future cleanup.
 * The logic has been centralized in `src/components/Providers.tsx` and `src/firebase/provider.tsx`.
 */
export function FirebaseClientProvider({ children }: { children: ReactNode }) {
  const firebaseServices = useMemo(() => {
    if (typeof window !== 'undefined') {
      return initializeFirebase();
    }
    return { firebaseApp: null, auth: null, firestore: null };
  }, []);

  if (!firebaseServices.firebaseApp) {
    // During SSR or if Firebase fails to initialize, just render children.
    // The actual FirebaseProvider will be rendered on the client inside Providers.
    return <>{children}</>;
  }

  return (
    <FirebaseProvider
      firebaseApp={firebaseServices.firebaseApp}
      auth={firebaseServices.auth!}
      firestore={firebaseServices.firestore!}
    >
      {children}
    </FirebaseProvider>
  );
}
