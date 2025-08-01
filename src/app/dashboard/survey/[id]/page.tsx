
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
    const [timeLeft, setTimeLeft] = useState(15);
    const [claimed, setClaimed] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    const playerRef = useRef<any>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const getSurvey = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/data/surveys.json');
            if (!res.ok) {
                throw new Error("Failed to fetch survey data.");
            }
            const data = await res.json();
            const surveys: Survey[] = data.surveys;
            
            const foundSurvey = surveys.find((s: Survey) => s.surveyId === id);

            if (foundSurvey) {
                setSurvey(foundSurvey);
                if (watchedSurveyIds?.includes(foundSurvey.surveyId)) {
                    setClaimed(true);
                }
            } else {
                setError("Survey not found.");
            }
        } catch (err) {
            console.error("Failed to fetch survey:", err);
            setError("Failed to load survey details.");
        } finally {
            setIsLoading(false);
        }
    }, [id, watchedSurveyIds]);

    useEffect(() => {
        if (id) {
            getSurvey();
        }
    }, [id, getSurvey]);
    
    const handleClaim = useCallback(() => {
        if (claimed) return; // Guard against multiple claims

        setClaimed(true);
        
        if (survey) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
        }
    }, [claimed, survey, addBalance, addWatchedSurvey, toast]);
    
    const stopTimer = useCallback(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }
    },[]);
    
    const startTimer = useCallback(() => {
        if (timerRef.current || claimed) return; 
        timerRef.current = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    stopTimer();
                    handleClaim();
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);
    }, [claimed, handleClaim, stopTimer]);
    
    const onPlayerStateChange = useCallback((event: any) => {
        const playerState = event.data;

        if (playerState === (window as any).YT.PlayerState.PLAYING) {
            startTimer();
        } else if (playerState === (window as any).YT.PlayerState.ENDED) {
            // Stop timer if it's running and claim if not already claimed
            if (!claimed) {
                 handleClaim();
            }
            // Redirect to dashboard when video ends
            router.push('/dashboard');
        } else if (playerState === (window as any).YT.PlayerState.PAUSED) {
            // The timer now continues even when paused.
        }
    }, [startTimer, claimed, handleClaim, router]);

    const createPlayer = useCallback(() => {
        const videoId = survey ? getYouTubeID(survey.surveyVideoUrl) : null;
        if (!videoId || playerRef.current) return;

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
                    setIsLoading(false);
                    event.target.pauseVideo();
                },
                'onStateChange': onPlayerStateChange
            }
        });
    }, [survey, onPlayerStateChange]);

    useEffect(() => {
        if (!survey || isLoading) return;

        const setupPlayer = () => {
             if (!(window as any).YT || !(window as any).YT.Player) {
                 return;
             }
             if (!playerRef.current) {
                createPlayer();
             }
        };

        if (!(window as any).YT || !(window as any).YT.Player) {
            const tag = document.createElement('script');
            tag.id = 'youtube-iframe-api';
            tag.src = "https://www.youtube.com/iframe_api";
            
            // Prevent duplicate script injection
            if (!document.getElementById(tag.id)) {
                 const firstScriptTag = document.getElementsByTagName('script')[0];
                if (firstScriptTag && firstScriptTag.parentNode) {
                    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
                }
            }
           
            (window as any).onYouTubeIframeAPIReady = () => {
                setupPlayer();
            };
        } else {
             setupPlayer();
        }

        return () => {
            stopTimer();
            if (playerRef.current && typeof playerRef.current.destroy === 'function') {
                try {
                   playerRef.current.destroy();
                } catch(e) {
                    console.error("Error destroying youtube player on unmount", e);
                }
                playerRef.current = null;
            }
             (window as any).onYouTubeIframeAPIReady = undefined;
        };
    }, [survey, isLoading, createPlayer, stopTimer]);


    const handleSkip = () => {
        router.push('/dashboard');
    };
    
    if (isLoading && !playerRef.current) {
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
                       {videoId ? (
                            <div id="youtube-player" className="absolute top-0 left-0 w-full h-full"></div>
                        ) : (
                             <div className="text-center text-white p-4">
                                <AlertCircle className="h-10 w-10 mx-auto mb-2 text-destructive" />
                                <p className="font-semibold">Invalid Video URL</p>
                                <p className="text-sm">Could not find a valid YouTube video.</p>
                            </div>
                        )}
                         {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                            </div>
                        )}
                    </div>
                    
                    <div className="space-y-4">
                        {!claimed ? (
                            <>
                                <Progress value={progress} />
                                <p className="text-center text-muted-foreground">
                                    {timeLeft > 0 ? `Claiming your reward in ${timeLeft} seconds...` : "Claiming your reward..."}
                                </p>
                            </>
                        ) : (
                            <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                                <AlertDescription className="text-green-800 dark:text-green-300">
                                    Reward claimed! You've earned <span className="font-bold">Kshs {survey.surveyAmount}</span>. The video will continue playing.
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="flex justify-center gap-4">
                            <Button onClick={handleSkip} variant="secondary">
                                Skip Video
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

    