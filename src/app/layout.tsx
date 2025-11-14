
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { UserProvider } from '@/contexts/UserContext';
import { ToastProvider } from '@/hooks/use-toast.tsx';
import Script from 'next/script';
import { FirebaseClientProvider } from '@/firebase/client-provider';


export const metadata: Metadata = {
  title: 'PesaWatch - Earn Money Watching Videos in Kenya',
  description: 'Join PesaWatch to earn real cash by watching videos and completing simple surveys. Get paid through M-PESA. Simple, fast, and rewarding.',
  keywords: ['PesaWatch', 'earn money online', 'Kenya', 'M-PESA', 'watch videos for money', 'paid surveys', 'online jobs Kenya'],
  authors: [{ name: 'PesaWatch' }],
  manifest: "/manifest.json",
  openGraph: {
    title: 'PesaWatch - Earn Money Watching Videos in Kenya',
    description: 'Join PesaWatch to earn real cash by watching videos and completing simple surveys. Get paid through M-PESA. Simple, fast, and rewarding.',
    url: 'https://pesawatch.com', // Replace with your actual domain
    siteName: 'PesaWatch',
    images: [
      {
        url: 'https://placehold.co/1200x630.png', // Replace with your actual OG image URL
        width: 1200,
        height: 630,
        alt: 'PesaWatch - Earn Money Online in Kenya',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PesaWatch - Earn Money Watching Videos in Kenya',
    description: 'Join PesaWatch to earn real cash by watching videos and completing simple surveys. Get paid through M-PESA. Simple, fast, and rewarding.',
    // images: ['https://placehold.co/1200x630.png'], // Replace with your actual Twitter image URL
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <head>
        {/* Google tag (gtag.js) */}
        <Script async src="https://www.googletagmanager.com/gtag/js?id=AW-17647684911"></Script>
        <Script id="gtag-init-new" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'AW-17647684911');
          `}
        </Script>
        {/* New Google tag (gtag.js) */}
        <Script async src="https://www.googletagmanager.com/gtag/js?id=AW-17680146347"></Script>
        <Script id="gtag-init-new-2" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'AW-17680146347');
          `}
        </Script>
        {/* New Google tag (gtag.js) */}
        <Script async src="https://www.googletagmanager.com/gtag/js?id=AW-17720621152"></Script>
        <Script id="gtag-init-new-3" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'AW-17720621152');
          `}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet" />
        <Script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" defer></Script>
        <Script id="onesignal-init" strategy="afterInteractive">
          {`
            window.OneSignalDeferred = window.OneSignalDeferred || [];
            OneSignalDeferred.push(function(OneSignal) {
              OneSignal.init({
                appId: "fa36a420-e77c-4075-baf6-1aad38d18fce",
              });
            });
          `}
        </Script>
         <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=AW-17454971645"
        ></Script>
        <Script
          id="gtag-init"
          strategy="afterInteractive"
        >
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17454971645');
          `}
        </Script>
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <ToastProvider>
           <FirebaseClientProvider>
             <UserProvider>
                {children}
                <Toaster />
             </UserProvider>
           </FirebaseClientProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
