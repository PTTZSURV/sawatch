

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { PartyPopper, CheckCircle, Loader2, Star } from 'lucide-react';

const segments = ["10K", "20K", "30K", "40K", "50K", "60K", "70K", "80K", "90K", "80K", "70K", "60K", "50K", "40K", "30K", "20K"];
const segmentColors = ["#FF4136", "#FF851B", "#FFDC00", "#2ECC40", "#0074D9", "#B10DC9", "#F012BE", "#3D9970", "#FF4136", "#FF851B", "#FFDC00", "#2ECC40", "#0074D9", "#B10DC9", "#F012BE", "#3D9970"];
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

    const actualPrize = Math.floor(Math.random() * (500 - 300 + 1)) + 300;
    setPrize(actualPrize);
    
    // Find a random segment index. We don't need to match the prize value, just spin to a random segment.
    const prizeIndex = Math.floor(Math.random() * segments.length);

    const randomSpins = Math.floor(Math.random() * 5) + 5; // 5 to 9 full spins
    const targetRotation = (randomSpins * 360) - (prizeIndex * segmentAngle) - (segmentAngle / 2);
    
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
      <div className="flex items-center justify-center min-h-screen bg-[#A31923]">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#A31923] p-4 text-white">
      <div className="text-center bg-transparent max-w-lg w-full">
        {!spun ? (
            <>
                <h1 className="text-6xl md:text-7xl font-bold tracking-wider mb-2" style={{fontFamily: 'Arial, sans-serif', textShadow: '3px 3px 0px #000'}}>SPIN PESA</h1>
                <p className="text-lg text-yellow-300 mb-8">Spin the wheel to win your welcome bonus!</p>
            </>
        ): (
             <div className="mx-auto bg-yellow-400/20 border-2 border-yellow-400 rounded-full p-4 w-fit mb-4">
                <PartyPopper className="h-10 w-10 text-yellow-300" />
            </div>
        )}


        {!spun ? (
          <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto my-8">
            <div 
                className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-10 w-12 h-16"
            >
                <svg viewBox="0 0 52 70" fill="none" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-lg">
                    <path d="M26 70C26 70 52 45.4545 52 26.1364C52 6.81818 40.3594 0 26 0C11.6406 0 0 6.81818 0 26.1364C0 45.4545 26 70 26 70Z" fill="#FFD700"/>
                    <path d="M26 70C26 70 52 45.4545 52 26.1364C52 6.81818 40.3594 0 26 0C11.6406 0 0 6.81818 0 26.1364C0 45.4545 26 70 26 70Z" fill="url(#paint0_linear_1_2)"/>
                    <circle cx="26" cy="26" r="10" fill="#FF4E4E"/>
                    <path d="M26 21C28.25 18.1667 33 18.4 34.5 22C36.5 26.5 28.25 31.5 26 33C23.75 31.5 15.5 26.5 17.5 22C19.5 17.5 23.75 18.1667 26 21Z" fill="white"/>
                    <defs>
                        <linearGradient id="paint0_linear_1_2" x1="26" y1="0" x2="26" y2="70" gradientUnits="userSpaceOnUse">
                        <stop stopColor="white" stopOpacity="0.6"/>
                        <stop offset="1" stopColor="white" stopOpacity="0.1"/>
                        </linearGradient>
                    </defs>
                </svg>
            </div>
            <div className="relative w-full h-full rounded-full border-8 border-[#FFD700] shadow-2xl bg-[#C0C0C0]" style={{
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
                             x: 100 + 75 * Math.cos(Math.PI * textAngle / 180),
                             y: 100 + 75 * Math.sin(Math.PI * textAngle / 180)
                        };

                        return (
                            <g key={index}>
                                <path d={pathData} fill={segmentColors[index]} stroke="#FFFFFF" strokeWidth="1"/>
                                <text
                                    x={textPos.x}
                                    y={textPos.y}
                                    dy=".3em"
                                    textAnchor="middle"
                                    transform={`rotate(${textAngle + 90}, ${textPos.x}, ${textPos.y})`}
                                    className="text-lg font-bold fill-current text-white"
                                    style={{textShadow: '1px 1px 2px rgba(0,0,0,0.5)'}}
                                >
                                    {segment}
                                </text>
                            </g>
                        );
                    })}
                </svg>
                 <div 
                    className="absolute inset-8 rounded-full border-4 border-white flex items-center justify-center bg-blue-500"
                    style={{boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'}}
                 >
                    <Star className="absolute top-1/2 left-1/2 -translate-x-[70%] -translate-y-[70%] w-4 h-4 text-white/50 animate-pulse [animation-delay:0.2s]" fill="white" />
                    <Star className="absolute top-1/2 left-1/2 translate-x-[70%] -translate-y-[60%] w-3 h-3 text-white/50 animate-pulse [animation-delay:0.4s]" fill="white"/>
                     <Button size="lg" onClick={handleSpin} className="h-24 w-24 rounded-full text-2xl font-bold bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 shadow-lg disabled:opacity-50 border-2 border-white" disabled={spinning}>
                        {spinning ? <Loader2 className="animate-spin" /> : 'Spin'}
                    </Button>
                </div>
            </div>
          </div>
        ) : (
            <div className="my-8 flex flex-col items-center justify-center h-80 md:h-96 bg-black/20 rounded-lg p-8 border-2 border-yellow-400">
                <p className="text-yellow-300 text-xl">You've won:</p>
                <p className="text-7xl font-bold text-white my-4 drop-shadow-lg">Kshs {prize}</p>
                <div className="flex items-center gap-2 text-green-400">
                    <CheckCircle className="h-5 w-5" />
                    <span>Added to your balance!</span>
                </div>
            </div>
        )}
        
        {spun && (
          <Button size="lg" onClick={handleClaim} className="w-full bg-yellow-400 text-black hover:bg-yellow-500 text-lg font-bold">
            Proceed to Verification
          </Button>
        )}
      </div>
    </div>
  );
}
