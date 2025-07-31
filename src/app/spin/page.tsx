
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2 } from 'lucide-react';

export default function SpinPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoaded, addBalance, completeFirstLogin, isFirstLogin } = useUser();
  const { toast } = useToast();
  const [spun, setSpun] = useState(false);
  const [prize, setPrize] = useState(0);

  useEffect(() => {
    if (isLoaded && !isAuthenticated) {
      router.replace('/login');
    }
    // If user is loaded, authenticated, but it's not their first login, redirect them.
    if (isLoaded && isAuthenticated && user && !isFirstLogin) {
      router.replace('/dashboard');
    }
  }, [isLoaded, isAuthenticated, user, router, isFirstLogin]);

  const handleSpin = () => {
    const randomPrize = Math.floor(Math.random() * (800 - 500 + 1)) + 500;
    setPrize(randomPrize);
    setSpun(true);
    addBalance(randomPrize);
    toast({
        title: "Congratulations!",
        description: `You've won Kshs ${randomPrize}!`,
    });
  };

  const handleClaim = () => {
    completeFirstLogin();
    router.replace('/dashboard');
  };

  if (!isLoaded || !isAuthenticated || !user || isFirstLogin === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
      <div className="text-center bg-white dark:bg-card p-8 rounded-lg shadow-xl max-w-md">
        <div className="mx-auto bg-accent text-accent-foreground rounded-full p-4 w-fit mb-4">
            <PartyPopper className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-headline font-bold mb-2">Your Welcome Bonus!</h1>
        <p className="text-muted-foreground mb-6">Spin the wheel to win a cash prize between Kshs 500 and Kshs 800.</p>

        {!spun ? (
            <div className="my-8 flex items-center justify-center h-64 w-64 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 border-4 border-dashed border-primary/50 animate-spin-slow">
                <Button size="lg" onClick={handleSpin} className="h-24 w-24 rounded-full text-xl font-bold bg-primary hover:bg-primary/90">SPIN</Button>
            </div>
        ) : (
            <div className="my-8 flex flex-col items-center justify-center h-64">
                <p className="text-muted-foreground">You've won:</p>
                <p className="text-6xl font-bold text-primary my-4">Kshs {prize}</p>
                <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle className="h-5 w-5" />
                    <span>Added to your balance!</span>
                </div>
            </div>
        )}
        
        {spun && (
          <Button size="lg" onClick={handleClaim} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
            Claim & Go to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
