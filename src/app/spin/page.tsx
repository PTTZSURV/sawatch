
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

const segments = ["1000", "300", "500", "150", "2500", "800", "5000", "100", "200", "1500", "600", "250", "4000", "700", "2000", "400"];
const segmentColors = ["#FFD700", "#FF69B4", "#FFA500", "#FF4500", "#DC143C", "#C71585", "#ADFF2F", "#FFFF00", "#FF8C00", "#9932CC", "#40E0D0", "#FF1493", "#32CD32", "#FFD700", "#BA55D3", "#00FFFF"];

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
    const actualPrize = parseInt(segments[randomPrizeIndex], 10);
    setPrize(actualPrize);
    
    const randomSpins = Math.floor(Math.random() * 5) + 5; 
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4 text-white">
      <div className="text-center w-full max-w-lg">
        
        {spun && (
             <div className="mx-auto bg-primary/10 border-2 border-primary rounded-full p-4 w-fit mb-4">
                <PartyPopper className="h-10 w-10 text-primary" />
            </div>
        )}

        {!spun ? (
          <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto my-8">
            <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10 w-12 h-16"
            >
                <svg viewBox="0 0 52 70" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
                    <path d="M26 70C26 70 52 45.4545 52 26.1364C52 6.81818 40.3594 0 26 0C11.6406 0 0 6.81818 0 26.1364C0 45.4545 26 70 26 70Z" fill="#FFD700"/>
                </svg>
            </div>
            <div className="relative w-full h-full rounded-full border-8 border-yellow-400 shadow-2xl bg-gray-800" style={{
                 transition: 'transform 6s cubic-bezier(0.2, 0.8, 0.2, 1)',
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
                             x: 100 + 65 * Math.cos(Math.PI * textAngle / 180),
                             y: 100 + 65 * Math.sin(Math.PI * textAngle / 180)
                        };

                        return (
                            <g key={index}>
                                <path d={pathData} fill={segmentColors[index % segmentColors.length]} stroke="#fff" strokeWidth="1"/>
                                <text
                                    x={textPos.x}
                                    y={textPos.y}
                                    dy=".3em"
                                    textAnchor="middle"
                                    transform={`rotate(${textAngle + 90}, ${textPos.x}, ${textPos.y})`}
                                    className="text-xs font-bold fill-current text-black"
                                    style={{textShadow: '1px 1px 0px rgba(255,255,255,0.3)'}}
                                >
                                    {`Kshs ${segment}`}
                                </text>
                            </g>
                        );
                    })}
                </svg>
                 <div 
                    className="absolute inset-8 rounded-full border-4 border-white flex items-center justify-center bg-blue-500"
                    style={{boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'}}
                 >
                     <button onClick={handleSpin} className="h-full w-full rounded-full text-2xl font-bold text-white uppercase tracking-wider" disabled={spinning}>
                        {spinning ? <Loader2 className="animate-spin" /> : 'Spin'}
                    </button>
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
            <RefreshCw className={`mr-2 h-5 w-5 ${spinning ? 'animate-spin' : ''}`} />
            Spin to Win
          </Button>
        )}
      </div>
    </div>
  );
}
