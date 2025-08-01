
'use client';
import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Survey } from '@/lib/types';
import { ArrowLeft, PlayCircle, Star } from 'lucide-react';
import Image from 'next/image';
import Script from 'next/script';

export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const [earned, setEarned] = useState(false);
    const [videoReady, setVideoReady] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const playerRef = useRef<any>(null);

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

    const onPlayerReady = (event: any) => {
        // The player is ready, but we don't autoplay here.
        // The user will click the play button.
    };
    
    const onPlayerStateChange = (event: any) => {
        // YT.PlayerState.PLAYING is 1
        if (event.data === 1 && !isPlaying) {
             setIsPlaying(true);
        }
    };

    useEffect(() => {
        const createPlayer = () => {
             if (videoReady && videoId && !playerRef.current) {
                playerRef.current = new (window as any).YT.Player('youtube-player', {
                    height: '100%',
                    width: '100%',
                    videoId: videoId,
                    playerVars: {
                        'autoplay': 0, 
                        'controls': 1,
                        'rel': 0,
                    },
                    events: {
                        'onReady': onPlayerReady,
                        'onStateChange': onPlayerStateChange
                    }
                });
            }
        };

        if (typeof window !== 'undefined' && 'YT' in window && window.YT.Player) {
            createPlayer();
        } else if (typeof window !== 'undefined') {
            (window as any).onYouTubeIframeAPIReady = () => {
                setVideoReady(true);
            };
        }

    }, [videoReady, videoId]);

    useEffect(() => {
      if(videoReady){
        const createPlayer = () => {
            if (videoId && !playerRef.current) {
              playerRef.current = new (window as any).YT.Player('youtube-player', {
                  height: '100%',
                  width: '100%',
                  videoId: videoId,
                  playerVars: {
                      'autoplay': 0, 
                      'controls': 1,
                      'rel': 0,
                  },
                  events: {
                      'onReady': onPlayerReady,
                      'onStateChange': onPlayerStateChange
                  }
              });
            }
        };
        createPlayer();
      }
    }, [videoReady, videoId]);
    
    const handlePlayClick = () => {
        if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
            playerRef.current.playVideo();
        }
    }


    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isPlaying && timeLeft > 0) {
            timer = setTimeout(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        }
        return () => clearTimeout(timer);
    }, [isPlaying, timeLeft]);

    const handleClaim = () => {
        if (survey && !earned) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
            setEarned(true);
            setTimeout(() => router.push('/dashboard'), 2500); // Wait for animation
        }
    };
    
    const handleSkip = () => {
        router.push('/dashboard');
    }

    const progress = survey && isPlaying ? ((15 - timeLeft) / 15) * 100 : 0;
    
    if (!survey) return (
        <div className="flex items-center justify-center h-full">
            <p>Loading survey...</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <Script
                src="https://www.youtube.com/iframe_api"
                strategy="lazyOnload"
                onReady={() => setVideoReady(true)}
            />
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                    <CardDescription>Watch the video to earn Kshs {survey.surveyAmount}</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                     <div className="aspect-video bg-black rounded-lg mb-4 relative">
                        <div id="youtube-player" className="w-full h-full rounded-lg" />
                        
                        {!isPlaying && (
                            <div 
                                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg cursor-pointer"
                                onClick={handlePlayClick}
                            >
                               <Image 
                                    src={thumbnailUrl} 
                                    alt="Video thumbnail"
                                    fill
                                    style={{objectFit: "cover"}}
                                    className="rounded-lg -z-10"
                                />
                                <PlayCircle className="h-20 w-20 text-white/80" />
                            </div>
                        )}
                    </div>
                    
                    {earned && (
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
                            {!isPlaying ? "Click play to start the video and timer." : timeLeft > 0 ? `You can skip in ${timeLeft} seconds...` : "You can now claim your earnings or skip."}
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button onClick={handleClaim} disabled={!isPlaying || timeLeft > 0 || earned} className="bg-primary hover:bg-primary/90">
                                {earned ? 'Claimed!' : `Claim Kshs ${survey.surveyAmount}`}
                            </Button>
                            <Button onClick={handleSkip} variant="secondary" disabled={timeLeft > 0 && isPlaying}>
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
