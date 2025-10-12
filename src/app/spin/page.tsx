
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

const segments = [
    { value: "800", color: "#2EADD3" },
    { value: "450", color: "#EC407A" },
    { value: "600", color: "#F9A03F" },
    { value: "500", color: "#FFC700" },
    { value: "900", color: "#F15B28" },
    { value: "750", color: "#E53935" },
    { value: "850", color: "#4CAF50" },
    { value: "400",  color: "#B39DDB" },
    { value: "650", color: "#29B6F6" },
    { value: "550", color: "#F978D4" },
    { value: "700", color: "#F48037" },
    { value: "450", color: "#FDEB3B" },
    { value: "800", color: "#8BC34A" },
    { value: "500", color: "#FFB300" },
    { value: "900", color: "#9C27B0" },
    { value: "400", color: "#26A69A" }
];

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
    if (isLoaded && isAuthenticated && user && !isFirstLogin) {
      router.replace('/dashboard');
    }
  }, [isLoaded, isAuthenticated, user, router, isFirstLogin]);

  const handleSpin = () => {
    if (spinning || spun) return;
    
    setSpinning(true);

    const randomPrizeIndex = Math.floor(Math.random() * segments.length);
    const actualPrize = parseInt(segments[randomPrizeIndex].value, 10);
    setPrize(actualPrize);
    
    const randomSpins = Math.floor(Math.random() * 6) + 5;
    // The target is the middle of the segment.
    const targetAngle = (randomPrizeIndex * segmentAngle) + (segmentAngle / 2);
    // The final rotation is number of full spins + stopping at the target angle.
    // The initial pointer position is at the top (pointing down, so -90 degrees from a standard SVG coordinate system starting at 3 o'clock). 
    // We adjust by +90 to align with the top-down pointer.
    const targetRotation = (randomSpins * 360) - targetAngle + 90;
    
    setRotation(targetRotation);
    
    setTimeout(() => {
        setSpinning(false);
        setSpun(true);
        addBalance(actualPrize);
        toast({
            title: "Congratulations!",
            description: `You've won Kshs ${actualPrize}!`,
        });
    }, 6000); 
  };

  const handleClaim = () => {
    completeFirstLogin();
    router.replace('/verify');
  };

  if (!isLoaded || !isAuthenticated || !user || isFirstLogin === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-foreground">
      <div className="text-center w-full max-w-lg">
        
        {spun && (
             <div className="mx-auto bg-primary/10 border-2 border-primary rounded-full p-4 w-fit mb-4">
                <PartyPopper className="h-10 w-10 text-primary" />
            </div>
        )}
        <h1 className="text-3xl font-headline font-bold mb-2 text-primary">
            {spun ? `You've Won Kshs ${prize}!` : "Spin for Your Welcome Bonus!"}
        </h1>
        <p className="text-muted-foreground mb-8">
            {spun ? "The amount has been added to your balance." : "Spin the wheel to win a cash prize."}
        </p>

        {!spun ? (
          <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto my-8">
            <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10 w-10 h-12"
                style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))' }}
            >
                <svg viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 48C20 48 40 31.6364 40 18.2727C40 4.90909 31.0457 0 20 0C8.9543 0 0 4.90909 0 18.2727C0 31.6364 20 48 20 48Z" fill="hsl(var(--primary))"/>
                </svg>
            </div>
            <div 
                className="relative w-full h-full rounded-full border-8 border-primary shadow-2xl"
                style={{
                     transition: 'transform 6s cubic-bezier(0.2, 0.8, 0.2, 1)',
                     transform: `rotate(${rotation}deg)`
                 }}
            >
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
                            x: 100 + 65 * Math.cos(Math.PI * textAngle / 180),
                            y: 100 + 65 * Math.sin(Math.PI * textAngle / 180)
                        };
                        
                        return (
                            <g key={index}>
                                <path d={pathData} fill={segment.color} />
                                <text
                                    x={textPos.x}
                                    y={textPos.y}
                                    dy=".3em"
                                    textAnchor="middle"
                                    transform={`rotate(${textAngle + 90}, ${textPos.x}, ${textPos.y})`}
                                    className="text-base font-bold"
                                    fill="#FFFFFF"
                                >
                                    {segment.value}
                                </text>
                            </g>
                        );
                    })}
                </svg>
                 <div 
                    className="absolute inset-[35%] rounded-full flex items-center justify-center bg-primary cursor-pointer"
                    style={{boxShadow: 'inset 0 0 10px rgba(0,0,0,0.3)'}}
                    onClick={handleSpin}
                 >
                     <span className="text-lg font-bold text-primary-foreground uppercase tracking-wider">
                        SPIN
                    </span>
                </div>
            </div>
          </div>
        ) : (
            <div className="my-8 flex flex-col items-center justify-center h-80 md:h-96 bg-card rounded-lg p-8 border-2 border-primary">
                <p className="text-primary text-xl">You've won:</p>
                <p className="text-7xl font-bold text-foreground my-4 drop-shadow-lg">Kshs {prize}</p>
                <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle className="h-5 w-5" />
                    <span>Added to your balance!</span>
                </div>
            </div>
        )}
        
        {spun ? (
          <Button size="lg" onClick={handleClaim} className="w-full text-lg font-bold">
            Proceed to Verification
          </Button>
        ) : (
          <Button size="lg" onClick={handleSpin} disabled={spinning} className="w-full text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground">
            <RefreshCw className={cn('mr-2 h-5 w-5', spinning && 'animate-spin' )} />
            SPIN TO WIN
          </Button>
        )}
      </div>
    </div>
  );
}


    