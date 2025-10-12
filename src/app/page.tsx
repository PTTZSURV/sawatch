

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { Logo } from '@/components/Logo';

const splashScreens = [
  { text: 'Welcome to PesaWatch' },
  { text: 'Earn up to Kshs 30,000 Monthly' },
  { text: 'Earn from home', button: true },
];

export default function SplashPage() {
  const [screenIndex, setScreenIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const router = useRouter();
  const { isAuthenticated, isLoaded, isFirstLogin, isPhoneVerified } = useUser();

  useEffect(() => {
    if (isLoaded) {
      if (isAuthenticated) {
        if (isFirstLogin) {
            router.replace('/spin');
        } else if (!isPhoneVerified) {
            router.replace('/verify');
        } else {
            router.replace('/dashboard');
        }
      }
    }
  }, [isLoaded, isAuthenticated, isFirstLogin, isPhoneVerified, router]);

  useEffect(() => {
    if (!isLoaded || isAuthenticated) return; // Don't run splash screen if loading or authenticated

    if (screenIndex < splashScreens.length - 1) {
      const timer = setTimeout(() => {
        setVisible(false);
        setTimeout(() => {
          setScreenIndex((prevIndex) => prevIndex + 1);
          setVisible(true);
        }, 500); // fade out duration
      }, 2500); // stay duration
      return () => clearTimeout(timer);
    }
  }, [screenIndex, isLoaded, isAuthenticated]);

  const handleGetStarted = () => {
    router.push('/home');
  };

  // If loading or authenticated, show a loader while redirecting.
  if (!isLoaded || isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Only show splash content if not loaded and not authenticated
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4">
        <div className={`transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'} text-center`}>
            <div className="mb-6">
                <div className="bg-primary text-primary-foreground rounded-full p-4 inline-block">
                    <Logo className="h-12 w-12" />
                </div>
            </div>
            <h1 className="text-4xl md:text-5xl font-headline mb-4 text-primary">
                {splashScreens[screenIndex].text}
            </h1>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
                Your premier platform for earning rewards by watching videos and participating in surveys.
            </p>
            {splashScreens[screenIndex].button && (
            <Button
              onClick={handleGetStarted}
              size="lg"
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              Get Started
            </Button>
          )}
        </div>
    </div>
  );
}
