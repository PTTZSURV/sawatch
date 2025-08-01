
'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast.tsx';
import { Survey } from '@/lib/types';
import { ArrowLeft, Loader2, Star, AlertCircle, CheckCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

function getYouTubeID(url: string): string | null {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey, watchedSurveyIds } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [claimed, setClaimed] = useState(false);
    const [isClaimable, setIsClaimable] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    
    const playerRef = useRef<any>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const hasClaimedRef = useRef(false);

    useEffect(() => {
        const getSurvey = async () => {
            setIsLoading(true);
            try {
                // Instead of fetching all surveys, get them from local storage
                const storedSurveysData = localStorage.getItem('dailySurveys');
                if (!storedSurveysData) throw new Error("Daily surveys not found in local storage.");
                
                const { surveys } = JSON.parse(storedSurveysData);
                const foundSurvey = surveys.find((s: Survey) => s.surveyId === id);

                if (foundSurvey) {
                     if (watchedSurveyIds?.includes(foundSurvey.surveyId)) {
                        setClaimed(true);
                        hasClaimedRef.current = true;
                    }
                    setSurvey(foundSurvey);
                } else {
                    setError("Survey not found.");
                }
            } catch (err) {
                console.error("Failed to get survey:", err);
                setError("Failed to load survey details.");
            } finally {
                setIsLoading(false);
            }
        };

        if (id) {
            getSurvey();
        }
    }, [id, watchedSurveyIds]);


    const stopTimer = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const handleClaim = useCallback(() => {
        if (hasClaimedRef.current || !survey) return;

        hasClaimedRef.current = true;
        setClaimed(true);
        
        addBalance(survey.surveyAmount);
        addWatchedSurvey(survey.surveyId);
        toast({
            title: "Earnings Claimed!",
            description: `You've earned Kshs ${survey.surveyAmount}.`,
        });
        router.push('/dashboard');
    }, [survey, addBalance, addWatchedSurvey, toast, router]);


    const startTimer = useCallback(() => {
        if (timerRef.current || hasClaimedRef.current || isClaimable) return;
        
        timerRef.current = setInterval(() => {
            if (playerRef.current && typeof playerRef.current.getCurrentTime === 'function') {
                const currentTime = playerRef.current.getCurrentTime();
                const newProgress = Math.min((currentTime / 15) * 100, 100);
                setProgress(newProgress);

                if (currentTime >= 15) {
                    setIsClaimable(true);
                    stopTimer();
                }
            }
        }, 500); // Check every half a second
    }, [stopTimer, isClaimable]);

    const onPlayerStateChange = useCallback((event: any) => {
        const playerState = event.data;
        if (playerState === (window as any).YT.PlayerState.PLAYING) {
            startTimer();
        } else if (playerState === (window as any).YT.PlayerState.PAUSED) {
            stopTimer();
        } else if (playerState === (window as any).YT.PlayerState.ENDED) {
            stopTimer();
            router.push('/dashboard');
        }
    }, [startTimer, stopTimer, router]);


    useEffect(() => {
        if (!survey || isLoading) return;

        const videoId = getYouTubeID(survey.surveyVideoUrl);
        if (!videoId) {
            setError("Invalid YouTube video URL.");
            return;
        };

        const setupPlayer = () => {
            if (playerRef.current || !document.getElementById('youtube-player')) return;

            playerRef.current = new (window as any).YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: videoId,
                playerVars: {
                    autoplay: 0,
                    controls: 1,
                    modestbranding: 1,
                    rel: 0,
                },
                events: {
                    'onReady': (event: any) => {
                         event.target.pauseVideo();
                    },
                    'onStateChange': onPlayerStateChange
                }
            });
        };

        if (!(window as any).YT || !(window as any).YT.Player) {
            const tag = document.createElement('script');
            tag.id = 'youtube-iframe-api';
            tag.src = "https://www.youtube.com/iframe_api";
            (window as any).onYouTubeIframeAPIReady = setupPlayer;
            
            const firstScriptTag = document.getElementsByTagName('script')[0];
            if (firstScriptTag?.parentNode && !document.getElementById(tag.id)) {
                firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
            }
        } else {
            setupPlayer();
        }
        
        return () => {
            stopTimer();
        };

    }, [survey, isLoading, onPlayerStateChange, stopTimer]);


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

    return (
        <div className="max-w-4xl mx-auto">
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
                    <div className="aspect-video bg-black rounded-lg mb-4 relative flex items-center justify-center">
                       {!videoId ? (
                             <div className="text-center text-white p-4">
                                <AlertCircle className="h-10 w-10 mx-auto mb-2 text-destructive" />
                                <p className="font-semibold">Invalid Video URL</p>
                                <p className="text-sm">Could not find a valid YouTube video.</p>
                            </div>
                        ) : (
                            <div id="youtube-player" className="absolute top-0 left-0 w-full h-full"></div>
                        )}
                    </div>
                    
                    <div className="space-y-4">
                        <Progress value={progress} />
                        
                        {claimed ? (
                            <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                <AlertDescription className="text-green-800 dark:text-green-300">
                                    Reward claimed! You've earned <span className="font-bold">Kshs {survey.surveyAmount}</span>.
                                </AlertDescription>
                            </Alert>
                        ) : isClaimable ? (
                           <p className="text-center text-green-600 font-semibold">
                                You can now claim your reward!
                            </p>
                        ) : (
                           <p className="text-center text-muted-foreground">
                                Watch for 15 seconds to be able to claim your reward.
                            </p>
                        )}


                        <div className="flex justify-center gap-4">
                            <Button onClick={handleSkip} variant="secondary">
                                Skip Video
                            </Button>
                             <Button onClick={handleClaim} disabled={!isClaimable || claimed}>
                                {claimed ? (
                                    <>
                                        <CheckCircle className="mr-2 h-4 w-4" />
                                        Reward Claimed
                                    </>
                                ) : "Claim Reward"}
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

    