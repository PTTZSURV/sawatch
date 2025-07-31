
'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useUser } from '@/contexts/UserContext';
import { useToast } from '@/hooks/use-toast';
import { Survey } from '@/lib/types';
import { ArrowLeft, PlayCircle } from 'lucide-react';
import Image from 'next/image';

export default function SurveyPage() {
    const { id } = useParams();
    const router = useRouter();
    const { addBalance, addWatchedSurvey } = useUser();
    const { toast } = useToast();

    const [survey, setSurvey] = useState<Survey | null>(null);
    const [timeLeft, setTimeLeft] = useState(15);
    const [earned, setEarned] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        fetch('/data/surveys.json')
            .then(res => res.json())
            .then(data => {
                const foundSurvey = data.surveys.find((s: Survey) => s.surveyId === id);
                setSurvey(foundSurvey);
            });
    }, [id]);

    useEffect(() => {
        if (timeLeft > 0 && survey && isPlaying) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft, survey, isPlaying]);

    const handleClaim = () => {
        if (survey && !earned) {
            addBalance(survey.surveyAmount);
            addWatchedSurvey(survey.surveyId);
            toast({
                title: "Earnings Claimed!",
                description: `You've earned Kshs ${survey.surveyAmount}.`,
            });
            setEarned(true);
            setTimeout(() => router.push('/dashboard'), 1500);
        }
    };
    
    const handleSkip = () => {
        router.push('/dashboard');
    }
    
    const progress = survey ? ((15 - timeLeft) / 15) * 100 : 0;

    const getYouTubeThumbnail = (url: string) => {
        const videoId = url.split('embed/')[1];
        return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }

    if (!survey) return (
        <div className="flex items-center justify-center h-full">
            <p>Loading survey...</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{survey.surveyCategory}</CardTitle>
                    <CardDescription>Watch the video to earn Kshs {survey.surveyAmount}</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="aspect-video bg-black rounded-lg mb-4 relative">
                        {!isPlaying ? (
                            <div className="w-full h-full cursor-pointer relative" onClick={() => setIsPlaying(true)}>
                                <Image 
                                    src={getYouTubeThumbnail(survey.surveyVideoUrl)} 
                                    alt="Video thumbnail"
                                    layout="fill"
                                    objectFit="cover"
                                    className="rounded-lg"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                                    <PlayCircle className="h-20 w-20 text-white/80" />
                                </div>
                            </div>
                        ) : (
                            <iframe 
                                width="100%" 
                                height="100%" 
                                src={`${survey.surveyVideoUrl}?autoplay=1`} 
                                title="YouTube video player" 
                                frameBorder="0" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                                allowFullScreen
                                className="rounded-lg"
                            ></iframe>
                        )}
                    </div>

                    <div className="space-y-4">
                        <Progress value={progress} />
                        <p className="text-center text-muted-foreground">
                            {!isPlaying ? "Click play to start the video and timer." : timeLeft > 0 ? `You can skip in ${timeLeft} seconds...` : "You can now claim your earnings or skip."}
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button onClick={handleClaim} disabled={timeLeft > 0 || earned} className="bg-primary hover:bg-primary/90">
                                {earned ? 'Claimed!' : `Claim Kshs ${survey.surveyAmount}`}
                            </Button>
                            <Button onClick={handleSkip} variant="secondary" disabled={timeLeft > 0}>
                                Skip Video
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
