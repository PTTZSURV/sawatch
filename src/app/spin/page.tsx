
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

// Values and colors from the image
const segments = [
    { value: "1000", color: "#FFC700" }, // Yellow
    { value: "300", color: "#F978D4" }, // Pink
    { value: "500", color: "#F9A03F" }, // Orange
    { value: "150", color: "#F48037" }, // Light Orange
    { value: "2500", color: "#F15B28" }, // Orange-Red
    { value: "800", color: "#E53935" }, // Red
    { value: "5000", color: "#4CAF50" }, // Green
    { value: "100", color: "#F4806C" }, // Coral/Salmon
    { value: "200", color: "#FDEB3B" }, // Bright Yellow
    { value: "1500", color: "#B39DDB" }, // Light Purple
    { value: "600", color: "#29B6F6" }, // Blue
    { value: "250", color: "#EC407A" }, // Hot Pink/Magenta
    { value: "4000", color: "#8BC34A" }, // Light Green
    { value: "700", color: "#FFB300" }, // Orange-Yellow
    { value: "2000", color: "#9C27B0" }, // Purple
    { value: "400", color: "#26A69A" }  // Cyan/Turquoise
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
    
    // Calculate rotation to land on the prize. 5-10 full spins for effect.
    const randomSpins = Math.floor(Math.random() * 6) + 5; 
    const targetRotation = (randomSpins * 360) - (randomPrizeIndex * segmentAngle) - (segmentAngle / 2);
    
    setRotation(targetRotation);
    
    setTimeout(() => {
        setSpinning(false);
        setSpun(true);
        addBalance(actualPrize);
        toast({
            title: "Congratulations!",
            description: `You've won Kshs ${actualPrize}!`,
        });
    }, 6000); // Corresponds to animation duration
  };

  const handleClaim = () => {
    completeFirstLogin();
    router.replace('/verify');
  };

  if (!isLoaded || !isAuthenticated || !user || isFirstLogin === false) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#333333]">
        <Loader2 className="h-8 w-8 animate-spin text-yellow-400" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#333333] p-4 text-white">
      <div className="text-center w-full max-w-lg">
        
        {spun && (
             <div className="mx-auto bg-yellow-400/10 border-2 border-yellow-400 rounded-full p-4 w-fit mb-4">
                <PartyPopper className="h-10 w-10 text-yellow-400" />
            </div>
        )}
        <h1 className="text-3xl font-headline font-bold mb-2">
            {spun ? `You've Won Kshs ${prize}!` : "Spin for Your Welcome Bonus!"}
        </h1>
        <p className="text-gray-400 mb-8">
            {spun ? "The amount has been added to your balance." : "Spin the wheel to win a cash prize."}
        </p>

        {!spun ? (
          <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto my-8">
            {/* Pointer */}
            <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10 w-10 h-12"
                style={{ filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.5))' }}
            >
                <svg viewBox="0 0 40 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 48C20 48 40 31.6364 40 18.2727C40 4.90909 31.0457 0 20 0C8.9543 0 0 4.90909 0 18.2727C0 31.6364 20 48 20 48Z" fill="#FFC700"/>
                </svg>
            </div>
            {/* Wheel */}
            <div 
                className="relative w-full h-full rounded-full border-8 border-yellow-400 shadow-2xl"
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
                                    className="text-xs font-bold"
                                    fill="#FFFFFF"
                                    stroke="#000000"
                                    strokeWidth="0.3"
                                >
                                    {`Kshs ${segment.value}`}
                                </text>
                            </g>
                        );
                    })}
                </svg>
                {/* Center Spin button */}
                 <div 
                    className="absolute inset-[35%] rounded-full flex items-center justify-center bg-[#4A90E2] cursor-pointer"
                    style={{boxShadow: 'inset 0 0 10px rgba(0,0,0,0.3)'}}
                    onClick={handleSpin}
                 >
                     <span className="text-xl font-bold text-white uppercase tracking-wider">
                        SPIN
                    </span>
                </div>
            </div>
          </div>
        ) : (
            <div className="my-8 flex flex-col items-center justify-center h-80 md:h-96 bg-gray-800 rounded-lg p-8 border-2 border-yellow-400">
                <p className="text-yellow-400 text-xl">You've won:</p>
                <p className="text-7xl font-bold text-white my-4 drop-shadow-lg">Kshs {prize}</p>
                <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-5 w-5" />
                    <span>Added to your balance!</span>
                </div>
            </div>
        )}
        
        {spun ? (
          <Button size="lg" onClick={handleClaim} className="w-full text-lg font-bold bg-yellow-400 text-black hover:bg-yellow-500">
            Proceed to Verification
          </Button>
        ) : (
          <Button size="lg" onClick={handleSpin} disabled={spinning} className="w-full text-lg font-bold bg-yellow-400 text-black hover:bg-yellow-500">
            <RefreshCw className={cn('mr-2 h-5 w-5', spinning && 'animate-spin' )} />
            SPIN TO WIN
          </Button>
        )}
      </div>
    </div>
  );
}

