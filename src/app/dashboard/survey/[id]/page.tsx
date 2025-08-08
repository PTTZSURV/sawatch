
'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Survey } from '@/lib/types';
import { ArrowLeft, Loader2, AlertCircle, PartyPopper } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AdInterstitial } from '@/components/AdInterstitial';
import { AdBanner } from '@/components/AdBanner';
import { NativeAd } from '@/components/NativeAd';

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
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showRewardPopup, setShowRewardPopup] = useState(false);
    const [showInterstitial, setShowInterstitial] = useState(false);
    
    const playerRef = useRef<any>(null);
    const hasClaimedRef = useRef(false);

    useEffect(() => {
        const getSurvey = async () => {
            setIsLoading(true);
            try {
                const storedSurveysData = localStorage.getItem('dailySurveys');
                let foundSurvey: Survey | undefined;

                if (storedSurveysData) {
                    const { surveys } = JSON.parse(storedSurveysData);
                    foundSurvey = surveys.find((s: Survey) => s.surveyId === id);
                }
                
                if (!foundSurvey) {
                    const res = await fetch('/data/surveys.json');
                    if (!res.ok) throw new Error('Failed to fetch surveys');
                    const allSurveysData = await res.json();
                    foundSurvey = allSurveysData.surveys.find((s: Survey) => s.surveyId === id);
                }


                if (foundSurvey) {
                     if (watchedSurveyIds?.includes(foundSurvey.surveyId)) {
                        hasClaimedRef.current = true;
                        toast({ title: "Already Watched", description: "You have already earned a reward for this video.", variant: "default" });
                        router.replace('/dashboard');
                        return;
                    }
                    setSurvey(foundSurvey);
                    if (foundSurvey.ads?.interstitial?.enabled) {
                        setShowInterstitial(true);
                    }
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
    }, [id, watchedSurveyIds, router, toast]);

    const handleReward = useCallback(() => {
        if (hasClaimedRef.current || !survey) return;

        hasClaimedRef.current = true;
        addBalance(survey.surveyAmount);
        addWatchedSurvey(survey.surveyId);
        
        setShowRewardPopup(true);

        setTimeout(() => {
            router.replace('/dashboard');
        }, 5000);

    }, [survey, addBalance, addWatchedSurvey, router]);


    const onPlayerStateChange = useCallback((event: any) => {
        if (event.data === 0) { // Corresponds to YT.PlayerState.ENDED
           handleReward();
        }
    }, [handleReward]);


    useEffect(() => {
        if (!survey || isLoading || playerRef.current || showInterstitial) return;

        const videoId = getYouTubeID(survey.surveyVideoUrl);
        if (!videoId) {
            setError("Invalid YouTube video URL.");
            return;
        };

        // Load the IFrame Player API code asynchronously.
        if (!(window as any).YT) {
            const tag = document.createElement('script');
            tag.src = "https://www.youtube.com/iframe_api";
            const firstScriptTag = document.getElementsByTagName('script')[0];
            firstScriptTag.parentNode!.insertBefore(tag, firstScriptTag);
        }

        (window as any).onYouTubeIframeAPIReady = () => {
             if (!document.getElementById('youtube-player')) return;
            playerRef.current = new (window as any).YT.Player('youtube-player', {
                height: '100%',
                width: '100%',
                videoId: videoId,
                playerVars: {
                    autoplay: 1,
                    controls: 1,
                    modestbranding: 1,
                    rel: 0,
                    disablekb: 1,
                },
                events: {
                    'onReady': (event: any) => event.target.playVideo(),
                    'onStateChange': onPlayerStateChange
                }
            });
        };
        
        if ((window as any).YT && (window as any).YT.Player) {
             (window as any).onYouTubeIframeAPIReady();
        }
        
    }, [survey, isLoading, onPlayerStateChange, showInterstitial]);

    const handleInterstitialClose = () => {
        setShowInterstitial(false);
    };

    if (isLoading) {
         return (
             <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin mr-2"/>
                <p>Loading Video...</p>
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
                            <AlertDescription>{error || 'Could not load video details.'}</AlertDescription>
                        </Alert>
                    </CardContent>
                </Card>
            </div>
        );
    }
    
    if (showInterstitial && survey.ads?.interstitial) {
        return <AdInterstitial ad={survey.ads.interstitial} onClose={handleInterstitialClose} />;
    }

    const videoId = getYouTubeID(survey.surveyVideoUrl);

    return (
        <div className="max-w-4xl mx-auto pb-24">
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card className="overflow-hidden">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                    <CardDescription>Watch the full video to earn Kshs {survey.surveyAmount}</CardDescription>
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
                         {showRewardPopup && (
                            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-white z-10 animate-in fade-in-50 zoom-in-90">
                                <PartyPopper className="h-16 w-16 text-yellow-400 mb-4 animate-bounce" />
                                <h2 className="text-3xl font-bold font-headline animate-bounce [animation-delay:0.2s]">Congratulations!</h2>
                                <p className="text-xl mt-2">You've earned</p>
                                <p className="text-5xl font-bold text-primary my-2">Kshs {survey.surveyAmount}</p>
                                <p className="text-sm text-muted-foreground">Redirecting to dashboard...</p>
                            </div>
                        )}
                    </div>

                    {survey.ads?.native && <NativeAd ad={survey.ads.native} />}

                </CardContent>
            </Card>

            {survey.ads?.banner && <AdBanner ad={survey.ads.banner} />}
        </div>
    );
}
