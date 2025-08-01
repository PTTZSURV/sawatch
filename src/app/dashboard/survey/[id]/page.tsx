
'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Survey } from '@/lib/types';
import { ArrowLeft, PlayCircle, Star, Loader2 } from 'lucide-react';
import Image from 'next/image';
import Script from 'next/script';

declare global {
    interface Window {
        YT: any;
        onYouTubeIframeAPIReady: () => void;
    }
}


export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const [claimed, setClaimed] = useState(false);
    const [isApiReady, setIsApiReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const playerRef = useRef<any>(null);
    const playerDivRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const getSurvey = async () => {
            const storedSurveys = localStorage.getItem('shuffledSurveys');
            if (storedSurveys) {
                const surveys: Survey[] = JSON.parse(storedSurveys);
                const foundSurvey = surveys.find((s) => s.surveyId === id);
                if (foundSurvey) {
                    setSurvey(foundSurvey);
                    return;
                }
            }
            // Fallback if not in local storage
            try {
                const res = await fetch('/data/surveys.json');
                const data = await res.json();
                const foundSurvey = data.surveys.find((s: Survey) => s.surveyId === id);
                setSurvey(foundSurvey);
            } catch (error) {
                console.error("Failed to fetch survey:", error);
            }
        };

        if (id) {
          getSurvey();
        }
    }, [id]);
    
    useEffect(() => {
        // This function will be called by the YouTube API script once it's loaded
        window.onYouTubeIframeAPIReady = () => {
          setIsApiReady(true);
        };
    }, []);

    const getYouTubeVideoId = (url: string | undefined): string | null => {
        if (!url) return null;
        try {
            const urlObj = new URL(url);
            if (urlObj.hostname === 'youtu.be') {
                return urlObj.pathname.slice(1);
            }
            if (urlObj.hostname.includes('youtube.com')) {
                 const searchParams = urlObj.searchParams;
                 if (urlObj.pathname.startsWith('/embed/')) {
                    return urlObj.pathname.split('/')[2];
                 }
                 return searchParams.get('v');
            }
        } catch (e) {
            console.error('Invalid URL for YouTube video');
        }
        return null;
    };
    
    const videoId = getYouTubeVideoId(survey?.surveyVideoUrl);
    const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : 'https://placehold.co/1280x720.png';

    const onPlayerStateChange = (event: any) => {
        if (event.data === window.YT.PlayerState.PLAYING && !claimed) {
            setIsPlaying(true);
        } else {
            setIsPlaying(false);
        }
    }

    useEffect(() => {
        if (isApiReady && videoId && playerDivRef.current && !playerRef.current) {
            playerRef.current = new window.YT.Player(playerDivRef.current.id, {
                videoId: videoId,
                playerVars: {
                    'autoplay': 0,
                    'controls': 1,
                    'rel': 0,
                    'showinfo': 0
                },
                events: {
                    'onStateChange': onPlayerStateChange
                }
            });
        }
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [isApiReady, videoId]);

    const handlePlayClick = () => {
        if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
            playerRef.current.playVideo();
        }
    }

    const handleClaim = () => {
        if (survey && !claimed) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
            setClaimed(true);
            setTimeout(() => router.push('/dashboard'), 2500); // Wait for animation before redirect
        }
    };

    useEffect(() => {
        if (isPlaying && timeLeft > 0) {
            timerRef.current = setTimeout(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        } else if (isPlaying && timeLeft === 0 && !claimed) {
            handleClaim();
        }
        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [isPlaying, timeLeft, claimed]);
    
    
    const handleSkip = () => {
        router.push('/dashboard');
    }

    const progress = survey && isPlaying ? ((15 - timeLeft) / 15) * 100 : 0;
    
    if (!survey) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="animate-spin mr-2"/>
                <p>Loading survey...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <Script
                src="https://www.youtube.com/iframe_api"
                strategy="lazyOnload"
                onReady={() => {
                  if (window.YT && window.YT.loaded) {
                      setIsApiReady(true);
                  }
                }}
            />
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                    <CardDescription>Watch the video for 15 seconds to earn Kshs {survey.surveyAmount}</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                     <div className="aspect-video bg-black rounded-lg mb-4 relative">
                        <div id="youtube-player" ref={playerDivRef} className="w-full h-full rounded-lg" />
                        
                        {!isPlaying && !claimed && (
                            <div 
                                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg cursor-pointer"
                                onClick={handlePlayClick}
                            >
                               <Image 
                                    src={thumbnailUrl} 
                                    alt="Video thumbnail"
                                    fill
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    style={{objectFit: "cover"}}
                                    className="rounded-lg -z-10"
                                    data-ai-hint="video thumbnail"
                                    priority
                                />
                                <PlayCircle className="h-20 w-20 text-white/80" />
                            </div>
                        )}
                    </div>
                    
                    {claimed && (
                         <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-10 animate-in fade-in-50">
                            <div className="relative w-64 h-64">
                                {[...Array(12)].map((_, i) => (
                                    <Star 
                                        key={i} 
                                        className="absolute text-yellow-400 fill-yellow-400 animate-out fade-out-0 zoom-out-50"
                                        style={{ 
                                            top: '50%', left: '50%',
                                            transform: `translate(-50%, -50%) rotate(${i * 30}deg) translateY(-80px) scale(0)`,
                                            animationName: 'flare',
                                            animationDuration: '1.5s',
                                            animationIterationCount: '1',
                                            animationDelay: `${i * 0.05}s`,
                                            animationFillMode: 'forwards',
                                            width: '24px', height: '24px'
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="text-center -mt-48 animate-in fade-in-0 zoom-in-75 delay-300 duration-500">
                               <p className="text-lg text-muted-foreground">You&apos;ve earned</p>
                               <p className="text-5xl font-bold text-primary">Kshs {survey.surveyAmount}</p>
                            </div>
                         </div>
                    )}


                    <div className="space-y-4">
                        <Progress value={progress} />
                        <p className="text-center text-muted-foreground">
                            {!isPlaying && !claimed ? "Click play to start the video and timer." : 
                             timeLeft > 0 ? `Claiming your reward in ${timeLeft} seconds...` : 
                             claimed ? "Reward claimed! Redirecting..." : "Claiming your reward..."}
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button onClick={handleSkip} variant="secondary" disabled={isPlaying && !claimed}>
                                Skip Video
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <style jsx>{`
                @keyframes flare {
                    0% { transform: translate(-50%, -50%) rotate(0deg) translateY(0) scale(0); opacity: 1; }
                    50% { transform: translate(-50%, -50%) rotate(180deg) translateY(-100px) scale(1.2); opacity: 1; }
                    100% { transform: translate(-50%, -50%) rotate(360deg) translateY(-120px) scale(0); opacity: 0; }
                }
            `}</style>
        </div>
    );
}
