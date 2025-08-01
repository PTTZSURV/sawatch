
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
import Hls from 'hls.js';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const [claimed, setClaimed] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [videoError, setVideoError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);

    useEffect(() => {
        const getSurvey = async () => {
            setIsLoading(true);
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
                setVideoError("Failed to load survey details.");
            }
        };

        if (id) {
            getSurvey();
        }
    }, [id]);

    const handleClaim = useCallback(() => {
        if (survey && !claimed) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
            setClaimed(true);
            setTimeout(() => router.push('/dashboard'), 2500);
        }
    }, [survey, claimed, addBalance, addWatchedSurvey, router, toast]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !survey) return;

        const setupHls = () => {
            if (Hls.isSupported()) {
                if (hlsRef.current) {
                    hlsRef.current.destroy();
                }
                const hls = new Hls();
                hlsRef.current = hls;
                hls.loadSource(survey.surveyVideoUrl);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => {
                    setIsLoading(false);
                });
                hls.on(Hls.Events.ERROR, (event, data) => {
                    if (data.fatal) {
                        console.error('HLS fatal error:', data);
                        setVideoError("This video could not be loaded. This might be due to a network issue or a problem with the video source (CORS).");
                        setIsLoading(false);
                    }
                });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = survey.surveyVideoUrl;
                video.addEventListener('loadedmetadata', () => setIsLoading(false));
                video.addEventListener('error', () => {
                    setVideoError("This video could not be loaded.");
                    setIsLoading(false);
                });
            } else {
                 setIsLoading(false);
                 setVideoError("Your browser does not support this video format.");
            }
        };
        
        setIsLoading(true);
        setVideoError(null);

        if (survey.surveyVideoUrl.includes('.m3u8')) {
           setupHls();
        } else {
            // For non-HLS videos like mp4 or YouTube (which won't work directly)
            video.src = survey.surveyVideoUrl;
            video.addEventListener('loadedmetadata', () => setIsLoading(false));
            video.addEventListener('error', () => {
                setVideoError("This video could not be loaded. It may not be in a supported format or requires a specific player.");
                setIsLoading(false);
            });
        }
        
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleTimeUpdate = () => {
            if (video.currentTime >= 15 && !claimed) {
                handleClaim();
            } else {
                setTimeLeft(Math.max(0, 15 - Math.floor(video.currentTime)));
            }
        };

        video.addEventListener('play', handlePlay);
        video.addEventListener('pause', handlePause);
        video.addEventListener('timeupdate', handleTimeUpdate);

        return () => {
            video.removeEventListener('play', handlePlay);
            video.removeEventListener('pause', handlePause);
            video.removeEventListener('timeupdate', handleTimeUpdate);
            if (hlsRef.current) {
                hlsRef.current.destroy();
            }
        };
    }, [survey, claimed, handleClaim]);


    const handleSkip = () => {
        router.push('/dashboard');
    }

    const progress = (isPlaying && survey) ? ((15 - timeLeft) / 15) * 100 : 0;
    
    if (!survey && isLoading) {
         return (
             <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin mr-2"/>
                <p>Loading survey...</p>
            </div>
         )
    }

    if (!survey && !isLoading) {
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
                            <AlertDescription>{videoError || 'Could not load survey details.'}</AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            </div>
        )
    }


    return (
        <div className="max-w-4xl mx-auto">
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4" disabled={claimed}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card className="overflow-hidden">
                 {survey ? (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                            <CardDescription>Watch the video for 15 seconds to earn Kshs {survey.surveyAmount}</CardDescription>
                        </CardHeader>
                        <CardContent className="relative">
                            <div className="aspect-video bg-black rounded-lg mb-4 relative flex items-center justify-center">
                                {(isLoading || videoError) && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-70 z-10">
                                        {isLoading && !videoError && <Loader2 className="h-10 w-10 animate-spin text-white" />}
                                        {videoError ? (
                                            <div className="text-center text-white p-4">
                                                <AlertCircle className="h-10 w-10 mx-auto mb-2 text-destructive" />
                                                <p className="font-semibold">Video Error</p>
                                                <p className="text-sm">{videoError}</p>
                                            </div>
                                        ) : (
                                        <p className="text-white mt-2">Loading Video...</p>
                                        )}
                                    </div>
                                )}
                                <video 
                                    ref={videoRef}
                                    controls
                                    playsInline
                                    className="w-full h-full rounded-lg"
                                />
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
                                    {!isPlaying && !claimed ? "Press play on the video to start the timer." : 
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
                    </>
                ) : (
                     <div className="flex items-center justify-center p-12">
                        <Loader2 className="animate-spin mr-2"/>
                        <p>Loading survey...</p>
                    </div>
                )}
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
