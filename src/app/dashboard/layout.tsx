
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import Link from 'next/link';
import { Loader2, LogOut } from 'lucide-react';
import Script from 'next/script';
import { Logo } from '@/components/Logo';
import { BottomNavBar } from '@/components/BottomNavBar';
import { Button } from '@/components/ui/button';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoaded, logout } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && !isAuthenticated) {
      router.replace('/login');
    }
  }, [isLoaded, isAuthenticated, router]);

  const handleLogout = () => {
    logout();
  };

  if (!isLoaded) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="ml-2">Loading dashboard...</p>
        </div>
    );
  }
  
  if (!isAuthenticated) {
      // Return null or a loading spinner while redirecting
      return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="ml-2">Redirecting...</p>
        </div>
      );
  }

  return (
    <>
      {/* Event snippet for Page view conversion page */}
      <Script
        id="gtag-conversion-dashboard"
        strategy="lazyOnload"
      >
        {`
          if(typeof gtag === 'function') {
            gtag('event', 'conversion', {
                'send_to': 'AW-17647684911/20OZCL2GkqwbEK-aid9B',
                'value': 1.0,
                'currency': 'USD'
            });
          }
        `}
      </Script>
       {/* Event snippet for Page view conversion page */}
      <Script
        id="gtag-conversion-dashboard-2"
        strategy="lazyOnload"
      >
        {`
          if(typeof gtag === 'function') {
            gtag('event', 'conversion', {
                'send_to': 'AW-17720621152/gKWQCMCA5r8bEODw7IFC',
                'value': 1.0,
                'currency': 'USD'
            });
          }
        `}
      </Script>
      <div className="flex min-h-screen w-full flex-col bg-muted/40">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <Link href="/dashboard" className="flex items-center gap-2">
                <Logo className="h-8 w-8" />
                <span className="text-xl font-bold font-headline">PesaWatch</span>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Logout</span>
            </Button>
        </header>
        <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-auto pb-24">
            {children}
        </main>
        <BottomNavBar />
      </div>
    </>
  );
}
