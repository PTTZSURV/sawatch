
'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Survey } from '@/lib/types';
import { ArrowLeft, Loader2, Star, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Script from 'next/script';

function getYouTubeID(url: string): string | null {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const [claimed, setClaimed] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const playerRef = useRef<any>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const getSurvey = async () => {
        setIsLoading(true);
        try {
            const storedSurveys = localStorage.getItem('shuffledSurveys');
            let foundSurvey: Survey | undefined;
            if (storedSurveys) {
                const surveys: Survey[] = JSON.parse(storedSurveys);
                foundSurvey = surveys.find((s) => s.surveyId === id);
            }
            
            if (!foundSurvey) {
                const res = await fetch('/data/surveys.json');
                const data = await res.json();
                foundSurvey = data.surveys.find((s: Survey) => s.surveyId === id);
            }

            if (foundSurvey) {
                setSurvey(foundSurvey);
            } else {
                setError("Survey not found.");
            }
        } catch (err) {
            console.error("Failed to fetch survey:", err);
            setError("Failed to load survey details.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            getSurvey();
        }
    }, [id]);
    
    const handleClaim = useCallback(() => {
        if (survey && !claimed) {
            setClaimed(true);
        }
    }, [survey, claimed]);
    
    useEffect(() => {
        if(claimed && survey) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
            
            if (timerRef.current) clearInterval(timerRef.current);
            if (playerRef.current && typeof playerRef.current.destroy === 'function') {
                try {
                    playerRef.current.destroy();
                } catch (e) {
                    console.error("Error destroying youtube player", e);
                }
            }
            setTimeout(() => router.push('/dashboard'), 2500);
        }
    }, [claimed, survey, addBalance, addWatchedSurvey, toast, router]);

    const startTimer = useCallback(() => {
        if (timerRef.current) clearInterval(timerRef.current);
        timerRef.current = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timerRef.current!);
                    handleClaim();
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);
    }, [handleClaim]);

    const stopTimer = () => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    };
    
    const onPlayerStateChange = useCallback((event: any) => {
        // YT.PlayerState.PLAYING === 1
        if (event.data === 1) {
            startTimer();
        } else {
            // e.g. PAUSED, ENDED
            stopTimer();
        }
    }, [startTimer]);

    const createPlayer = useCallback(() => {
        const videoId = survey ? getYouTubeID(survey.surveyVideoUrl) : null;
        if (!videoId || playerRef.current || claimed) return;

        playerRef.current = new (window as any).YT.Player('youtube-player', {
            height: '100%',
            width: '100%',
            videoId: videoId,
            playerVars: {
                autoplay: 1,
                controls: 0,
                modestbranding: 1,
                rel: 0,
            },
            events: {
                'onReady': (event: any) => event.target.playVideo(),
                'onStateChange': onPlayerStateChange
            }
        });
    }, [survey, claimed, onPlayerStateChange]);

    useEffect(() => {
        if (survey && typeof window !== 'undefined' && (window as any).YT) {
            createPlayer();
        }
    }, [survey, createPlayer]);

    useEffect(() => {
        if (!(window as any).YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            window.onYouTubeIframeAPIReady = () => {
                if (survey) {
                    createPlayer();
                }
            }
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode!.insertBefore(tag, firstScriptTag);
        }

        // Cleanup on component unmount
        return () => {
            stopTimer();
            if (playerRef.current && typeof playerRef.current.destroy === 'function') {
                try {
                   playerRef.current.destroy();
                   playerRef.current = null;
                } catch(e) {
                    console.error("Error destroying youtube player on unmount", e);
                }
            }
             if ((window as any).onYouTubeIframeAPIReady) {
                (window as any).onYouTubeIframeAPIReady = null;
            }
        };
    }, [survey, createPlayer]);

    const handleSkip = () => {
        router.push('/dashboard');
    };
    
    if (isLoading) {
         return (
             <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin mr-2"/>
                <p>Loading survey...</p>
            </div>
         );
    }

    if (error || !survey) {
        return (
             <div className="max-w-4xl mx-auto p-4">
                 <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Button>
                <Card>
                    <CardContent className="p-6">
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error || 'Could not load survey details.'}</AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    const videoId = getYouTubeID(survey.surveyVideoUrl);
    const progress = ((15 - timeLeft) / 15) * 100;

    return (
        <div className="max-w-4xl mx-auto">
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4" disabled={claimed}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                    <CardDescription>Watch the video for 15 seconds to earn Kshs {survey.surveyAmount}</CardDescription>
                </CardHeader>
                <CardContent className="relative">
                    <div className="aspect-video bg-black rounded-lg mb-4 relative flex items-center justify-center">
                       {videoId ? (
                            <div id="youtube-player" className="absolute top-0 left-0 w-full h-full"></div>
                        ) : (
                             <div className="text-center text-white p-4">
                                <AlertCircle className="h-10 w-10 mx-auto mb-2 text-destructive" />
                                <p className="font-semibold">Invalid Video URL</p>
                                <p className="text-sm">Could not find a valid YouTube video.</p>
                            </div>
                        )}
                         {isLoading && !claimed && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        )}
                    </div>
                    
                    {claimed && (
                        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20 animate-in fade-in-50">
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
                            {timeLeft > 0 ? `Claiming your reward in ${timeLeft} seconds...` : 
                            claimed ? "Reward claimed! Redirecting..." : "Claiming your reward..."}
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button onClick={handleSkip} variant="secondary" disabled={timeLeft > 0 && !claimed}>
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
