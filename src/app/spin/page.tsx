
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2 } from 'lucide-react';

const segments = [350, 480, 300, 420, 500, 320, 380, 450];
const segmentCount = segments.length;
const segmentAngle = 360 / segmentCount;

export default function SpinPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoaded, addBalance, completeFirstLogin, isFirstLogin } = useUser();
  const { toast } = useToast();
  const [spinning, setSpinning] = useState(false);
  const [spun, setSpun] = useState(false);
  const [prize, setPrize] = useState(0);
  const [rotation, setRotation] = useState(0);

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
    if (spinning || spun) return;
    
    setSpinning(true);

    const randomPrize = Math.floor(Math.random() * (500 - 300 + 1)) + 300;
    
    // Find the closest segment to the random prize
    const prizeIndex = segments.indexOf(segments.reduce((prev, curr) => 
        Math.abs(curr - randomPrize) < Math.abs(prev - randomPrize) ? curr : prev
    ));
    const finalPrize = segments[prizeIndex];
    setPrize(finalPrize);

    const randomSpins = Math.floor(Math.random() * 4) + 4; // 4 to 7 full spins
    const targetRotation = (randomSpins * 360) - (prizeIndex * segmentAngle) - (segmentAngle / 2);
    
    setRotation(targetRotation);
    
    setTimeout(() => {
        setSpinning(false);
        setSpun(true);
        addBalance(finalPrize);
        toast({
            title: "Congratulations!",
            description: `You've won Kshs ${finalPrize}!`,
        });
    }, 5000); // Corresponds to animation duration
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
      <div className="text-center bg-white dark:bg-card p-8 rounded-lg shadow-xl max-w-md w-full">
        <div className="mx-auto bg-accent text-accent-foreground rounded-full p-4 w-fit mb-4">
            <PartyPopper className="h-10 w-10" />
        </div>
        <h1 className="text-3xl font-headline font-bold mb-2">Your Welcome Bonus!</h1>
        <p className="text-muted-foreground mb-6">Spin the wheel to win a cash prize.</p>

        {!spun ? (
          <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto my-8">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-10" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }}>
              <div className="h-8 w-8 bg-primary rounded-t-full"></div>
            </div>
            <div className="relative w-full h-full rounded-full border-4 border-primary shadow-inner" style={{
                 transition: 'transform 5s cubic-bezier(0.25, 0.1, 0.25, 1)',
                 transform: `rotate(${rotation}deg)`
             }}>
                <svg viewBox="0 0 200 200" className="w-full h-full">
                    {segments.map((segment, index) => {
                        const startAngle = index * segmentAngle;
                        const endAngle = (index + 1) * segmentAngle;
                        const start = {
                            x: 100 + 100 * Math.cos(Math.PI * startAngle / 180),
                            y: 100 + 100 * Math.sin(Math.PI * startAngle / 180)
                        };
                        const end = {
                            x: 100 + 100 * Math.cos(Math.PI * endAngle / 180),
                            y: 100 + 100 * Math.sin(Math.PI * endAngle / 180)
                        };
                        const largeArcFlag = segmentAngle > 180 ? 1 : 0;
                        const pathData = `M 100,100 L ${start.x},${start.y} A 100,100 0 ${largeArcFlag} 1 ${end.x},${end.y} Z`;
                        
                        const textAngle = startAngle + segmentAngle / 2;
                        const textPos = {
                             x: 100 + 70 * Math.cos(Math.PI * textAngle / 180),
                             y: 100 + 70 * Math.sin(Math.PI * textAngle / 180)
                        };

                        return (
                            <g key={index}>
                                <path d={pathData} fill={index % 2 === 0 ? 'hsl(var(--muted))' : 'hsl(var(--background))'} stroke="hsl(var(--border))" strokeWidth="1"/>
                                <text
                                    x={textPos.x}
                                    y={textPos.y}
                                    dy=".3em"
                                    textAnchor="middle"
                                    transform={`rotate(${textAngle + 90}, ${textPos.x}, ${textPos.y})`}
                                    className="text-sm font-bold fill-current text-foreground"
                                >
                                    {segment}
                                </text>
                            </g>
                        );
                    })}
                </svg>
                 <div className="absolute inset-4 rounded-full bg-background flex items-center justify-center">
                    <Button size="lg" onClick={handleSpin} className="h-24 w-24 rounded-full text-xl font-bold bg-primary hover:bg-primary/90 shadow-lg disabled:opacity-50" disabled={spinning}>
                        {spinning ? <Loader2 className="animate-spin" /> : 'SPIN'}
                    </Button>
                </div>
            </div>
          </div>
        ) : (
            <div className="my-8 flex flex-col items-center justify-center h-64 md:h-80">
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
