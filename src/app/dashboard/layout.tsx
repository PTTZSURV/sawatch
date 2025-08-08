
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useUser } from '@/contexts/UserContext';
import { DashboardSidebar } from '@/components/DashboardSidebar';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import Script from 'next/script';
import { Logo } from '@/components/Logo';


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    // A timeout to prevent flash of redirecting message on fast loads
    if (isLoaded) {
      const timer = setTimeout(() => {
          if (!isAuthenticated) {
              router.push('/login');
          }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, router, isLoaded]);

  if (!isLoaded || !isAuthenticated) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-background">
            <Loader2 className="h-8 w-8 animate-spin" />
            <p className="ml-2">Loading dashboard...</p>
        </div>
    );
  }

  return (
    <>
      <Script
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtag/js?id=AW-17421480849"
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17421480849');
          `,
        }}
      />
      {/* Event snippet for Page view conversion page */}
      <Script
        id="gtag-conversion"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            gtag('event', 'conversion', {
                'send_to': 'AW-17421480849/PR-TCJ_E3vwaEJHnmvNA',
                'value': 1.0,
                'currency': 'USD'
            });
          `,
        }}
      />
      <div className="flex min-h-screen w-full bg-muted/40">
        <aside className="hidden md:block w-64 flex-shrink-0 border-r">
          <DashboardSidebar />
        </aside>
        <div className="flex-1 flex flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:hidden">
              <Sheet>
                  <SheetTrigger asChild>
                      <Button size="icon" variant="outline">
                          <Menu className="h-5 w-5" />
                          <span className="sr-only">Toggle Menu</span>
                      </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-64 p-0">
                      <DashboardSidebar />
                  </SheetContent>
              </Sheet>
               <Link href="/dashboard" className="flex items-center gap-2">
                  <Logo className="h-8 w-8" />
                  <span className="text-xl font-bold font-headline">PesaWatch</span>
               </Link>
          </header>
          <main className="flex-1 p-4 md:p-8 overflow-auto">
              {children}
          </main>
        </div>
      </div>
    </>
  );
}
