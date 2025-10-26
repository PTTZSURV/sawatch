

'use client';
import React, { useEffect, useState, useMemo, Fragment } from 'react';
import { useUser } from '@/contexts/UserContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Crown, Video, Lock, Loader2, CheckCircle, Shield, PlayCircle, DollarSign, Calendar, Gift, Star, Download, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Survey, Plan, Ad, Referral } from '@/lib/types';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { NotificationCard } from '@/components/NotificationCard';
import Image from 'next/image';
import { subDays, format as formatDate } from 'date-fns';
import { NativeAd } from '@/components/NativeAd';
import { AdBanner } from '@/components/AdBanner';
import { AdInterstitial } from '@/components/AdInterstitial';
import { useCurrency } from '@/contexts/CurrencyContext';


interface Notification {
    name: string;
    phone: string;
    amount: number;
    imageUrl: string;
    aiHint?: string;
}

function getYouTubeID(url: string): string | null {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

export default function DashboardPage() {
    const { user, balance, points, plan, withdraw, watchedSurveyIds, referrals, todaysEarnings, referralEarnings, redeemPoints, whatsappInviteCount } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const { format, currency, rate, isCurrencyLoading } = useCurrency();
    const [surveys, setSurveys] = useState<Survey[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [isLoadingSurveys, setIsLoadingSurveys] = useState(true);
    const [withdrawalAmount, setWithdrawalAmount] = useState('');
    const [withdrawalError, setWithdrawalError] = useState('');
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);

    const [ads, setAds] = useState<Ad[]>([]);
    const [adsEnabled, setAdsEnabled] = useState(false);
    const [showInterstitial, setShowInterstitial] = useState(false);
    const [interstitialAd, setInterstitialAd] = useState<Ad | null>(null);
    const [targetSurveyId, setTargetSurveyId] = useState<string | null>(null);


    useEffect(() => {
        const fetchSurveysAndPlans = async () => {
            setIsLoadingSurveys(true);
            try {
                const [surveysRes, plansRes, adsRes] = await Promise.all([
                    fetch('/data/surveys.json'),
                    fetch('/data/plans.json'),
                    fetch('/data/ads.json'),
                ]);
                if (!surveysRes.ok) throw new Error('Failed to fetch surveys');
                if (!plansRes.ok) throw new Error('Failed to fetch plans');
                if (!adsRes.ok) throw new Error('Failed to fetch ads');

                const surveysData = await surveysRes.json();
                const plansData = await plansRes.json();
                const adsData = await adsRes.json();
                
                setAdsEnabled(adsData.adsEnabled);
                setAds(adsData.ads);
                setPlans(plansData.surveyPlans);

                const today = new Date().toISOString().split('T')[0];
                const storedSurveysData = localStorage.getItem('dailySurveys');
                let dailySurveys: Survey[] = [];

                if (storedSurveysData) {
                    const { date, surveys } = JSON.parse(storedSurveysData);
                    if (date === today) {
                        dailySurveys = surveys;
                    }
                }

                if (dailySurveys.length === 0) {
                    const shuffled = surveysData.surveys.sort(() => 0.5 - Math.random());
                    dailySurveys = shuffled;
                    localStorage.setItem('dailySurveys', JSON.stringify({ date: today, surveys: dailySurveys }));
                }
                
                setSurveys(dailySurveys);

            } catch (error) {
                console.error(error);
                setSurveys([]);
            } finally {
                setIsLoadingSurveys(false);
            }
        };

        fetchSurveysAndPlans();

        const fetchNotifications = async () => {
            try {
                const res = await fetch('/data/notifications.json');
                const data = await res.json();
                setNotifications(data.notifications);
            } catch (error) {
                console.error("Failed to fetch notifications: ", error);
            }
        };
        fetchNotifications();
    }, []);

    useEffect(() => {
        if (notifications.length > 0) {
            setCurrentNotification(notifications[0]);
            let index = 0;
            const interval = setInterval(() => {
                index = (index + 1) % notifications.length;
                setCurrentNotification(notifications[index]);
            }, 5000); // Change notification every 5 seconds

            return () => clearInterval(interval);
        }
    }, [notifications]);
    
    const { surveyLimit, minWithdrawal, requiredInvites } = useMemo(() => {
        const currentPlan = plans.find(p => p.planName === plan);
        return {
            surveyLimit: currentPlan?.dailySurvey || 1,
            minWithdrawal: currentPlan?.minimumWithdrawal || 3000,
            requiredInvites: 5, // This is now for referral link shares
        };
    }, [plan, plans]);

    const canWithdrawInvites = (whatsappInviteCount || 0) >= requiredInvites;

    const { nativeAds, bannerAd, interstitialAds } = useMemo(() => {
        if (!adsEnabled) return { nativeAds: [], bannerAd: null, interstitialAds: [] };
        const native = ads.filter(ad => ad.type === 'native');
        const banners = ads.filter(ad => ad.type === 'banner');
        const interstitials = ads.filter(ad => ad.type === 'interstitial');
        return {
            nativeAds: native,
            bannerAd: banners.length > 0 ? banners[Math.floor(Math.random() * banners.length)] : null,
            interstitialAds: interstitials,
        };
    }, [ads, adsEnabled]);


    const referralChartData = useMemo(() => {
        const data: { [key: string]: number } = {};
        for (let i = 6; i >= 0; i--) {
            const date = subDays(new Date(), i);
            const formattedDate = formatDate(date, 'MMM d');
            data[formattedDate] = 0;
        }

        if (referrals) {
            referrals.forEach(ref => {
                const refDate = new Date(ref.date);
                const formattedDate = formatDate(refDate, 'MMM d');
                if (data.hasOwnProperty(formattedDate)) {
                    data[formattedDate] += ref.amount * rate;
                }
            });
        }

        return Object.keys(data).map(date => ({ date, earnings: data[date] }));
    }, [referrals, rate]);


    const handleSurveyClick = (e: React.MouseEvent, isDisabled: boolean, isLocked: boolean, surveyId: string) => {
        e.preventDefault();
        if(isDisabled && !isLocked) return;
        
        if (isLocked) {
            router.push('/dashboard/upgrade');
            return;
        } 
        
        if (!isDisabled) {
            if (adsEnabled && interstitialAds.length > 0) {
                const randomInterstitial = interstitialAds[Math.floor(Math.random() * interstitialAds.length)];
                setInterstitialAd(randomInterstitial);
                setTargetSurveyId(surveyId);
                setShowInterstitial(true);
            } else {
                router.push(`/dashboard/survey/${surveyId}`);
            }
        }
    };
    
    const handleInterstitialClose = () => {
        setShowInterstitial(false);
        if (targetSurveyId) {
            router.push(`/dashboard/survey/${targetSurveyId}`);
        }
    };

    const handleWithdrawalRequest = () => {
        if (!balance) return;
        setIsWithdrawing(true);
        setWithdrawalError('');
        const amount = parseFloat(withdrawalAmount) / rate; // Convert back to KES for backend

        if (isNaN(amount) || amount <= 0) {
            setWithdrawalError("Please enter a valid amount.");
            setIsWithdrawing(false);
            return;
        }

        if (amount > balance) {
            setWithdrawalError("Withdrawal amount cannot exceed your balance.");
            setIsWithdrawing(false);
            return;
        }
        
        if(amount < minWithdrawal) {
             setWithdrawalError(`The minimum withdrawal for the ${plan} plan is ${format(minWithdrawal, 'KES')}.`);
             setIsWithdrawing(false);
             return;
        }
        
        if (!canWithdrawInvites) {
            setWithdrawalError(`You need at least ${requiredInvites} referral link shares to withdraw. You have ${whatsappInviteCount || 0}.`);
            setIsWithdrawing(false);
            return;
        }

        // Simulate API call
        setTimeout(() => {
            withdraw(amount);
            toast({
                title: "Withdrawal Request Successful",
                description: "Your request is being processed and will be completed within 3 working days. Your plan has been reset. Continue earning!",
            });
            setIsWithdrawing(false);
            setWithdrawalAmount('');
            setDialogOpen(false);
        }, 1500)

    }
    
    const handleRedeemPoints = () => {
        if (!points || points <= 0) return;
        const redeemedPoints = points;
        redeemPoints();
        toast({
            title: "Points Redeemed!",
            description: `${format(redeemedPoints, 'KES')} has been added to your main balance.`,
        });
    };
    
    const surveyAndAdCards = useMemo(() => {
        const items: JSX.Element[] = [];

        surveys.forEach((survey, index) => {
            const isWatched = watchedSurveyIds?.includes(survey.surveyId);
            const isLocked = surveys.indexOf(survey) >= surveyLimit && !isWatched;
            const isDisabled = isWatched || isLocked;
            const videoId = getYouTubeID(survey.surveyVideoUrl);
            const thumbnailUrl = videoId ? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` : 'https://placehold.co/320x180.png';

            const surveyCard = (
                 <Card key={survey.surveyId}
                    onClick={(e) => handleSurveyClick(e, isDisabled, isLocked, survey.surveyId)}
                    className={cn(
                        "overflow-hidden flex flex-col group transition-all duration-300",
                        isDisabled && !isLocked ? "opacity-60" : "cursor-pointer",
                        isLocked ? "border-dashed" : "hover:shadow-lg hover:border-primary",
                        isWatched && "border-green-500"
                    )}>
                    <div className="relative">
                        <Image src={thumbnailUrl} alt={survey.surveyCategory} width={320} height={180} className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300 flex items-center justify-center">
                           {!isLocked && !isWatched && <PlayCircle className="h-12 w-12 text-white/70 group-hover:text-white transition-colors" />}
                        </div>
                        
                        {isLocked && (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white p-2 text-center">
                                <Lock className="h-8 w-8 mb-2" />
                                <span className="text-sm font-semibold">Upgrade to watch</span>
                            </div>
                        )}
                         {isWatched && (
                            <div className="absolute inset-0 bg-green-900/60 flex flex-col items-center justify-center text-white p-2 text-center">
                                <CheckCircle className="h-8 w-8 mb-2" />
                                <span className="text-sm font-semibold">Watched</span>
                            </div>
                        )}
                        <div className="absolute top-2 right-2">
                             {surveys.indexOf(survey) === 0 && !survey.surveyPaid && !isLocked && !isWatched ? (
                                <div className="text-xs font-bold bg-primary text-primary-foreground px-2 py-1 rounded-full">FREE</div>
                            ) : !survey.surveyPaid && !isLocked && !isWatched ? (
                                 <Crown className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                            ) : null}
                        </div>
                    </div>
                    <CardHeader className="flex-grow">
                        <CardDescription>{survey.surveyCategory}</CardDescription>
                        <CardTitle className="text-lg leading-tight">Earn {format(survey.surveyAmount, 'KES')}</CardTitle>
                    </CardHeader>
                    <CardContent className="mt-auto">
                         <Button className={cn("w-full", isWatched && 'bg-gray-400')} disabled={isWatched || isLocked}>
                            {isLocked ? <><Shield className="mr-2" /> Upgrade to Watch</> : isWatched ? <><CheckCircle className="mr-2" /> Watched</> : <><Video className="mr-2" /> Watch Video</>}
                        </Button>
                    </CardContent>
                </Card>
            );
            
            items.push(surveyCard);

            // Inject native ad after every 4 videos
            if (adsEnabled && nativeAds.length > 0 && (index + 1) % 4 === 0) {
                 const randomNativeAd = nativeAds[Math.floor(Math.random() * nativeAds.length)];
                 items.push(
                    <div key={`native-ad-${index}`} className="sm:col-span-2 lg:col-span-3 xl:col-span-4">
                        <NativeAd ad={randomNativeAd} />
                    </div>
                 );
            }
        });

        return items;

    }, [surveys, watchedSurveyIds, surveyLimit, handleSurveyClick, adsEnabled, nativeAds, format]);

    if (isCurrencyLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {adsEnabled && showInterstitial && interstitialAd && (
                <AdInterstitial ad={interstitialAd} onClose={handleInterstitialClose} />
            )}
            
            <div className="flex flex-wrap gap-4 justify-between items-center">
                <h1 className="text-3xl font-headline font-bold">Dashboard</h1>
                <div className="flex gap-2">
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Withdraw Earnings</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Withdraw Earnings</DialogTitle>
                                <DialogDescription>
                                    Enter the amount you wish to withdraw. Funds will be sent to your M-PESA.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                {(parseFloat(withdrawalAmount) / rate >= minWithdrawal) && !canWithdrawInvites && (
                                    <Alert variant="destructive">
                                        <AlertCircle className="h-4 w-4" />
                                        <AlertDescription>
                                            Withdrawal is locked. You need to share your referral link at least {requiredInvites} times. You have {whatsappInviteCount || 0} shares. Visit the "Refer & Earn" page.
                                        </AlertDescription>
                                    </Alert>
                                )}
                                <div className="flex justify-between">
                                    <span>Current Balance:</span><span className="font-bold">{format(balance || 0, 'KES')}</span>
                                </div>
                                 <div className="flex justify-between">
                                    <span>Minimum Withdrawal:</span><span className="font-bold">{format(minWithdrawal, 'KES')}</span>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount to withdraw ({currency})</Label>
                                    <Input id="amount" type="number" placeholder={`e.g. ${minWithdrawal * rate}`} value={withdrawalAmount} onChange={e => setWithdrawalAmount(e.target.value)} />
                                </div>
                                {withdrawalError && (
                                    <Alert variant="destructive">
                                        <AlertDescription>{withdrawalError}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary" disabled={isWithdrawing}>
                                    Cancel
                                    </Button>
                                </DialogClose>
                                <Button onClick={handleWithdrawalRequest} disabled={isWithdrawing || !withdrawalAmount}>
                                    {isWithdrawing ? <Loader2 className="animate-spin" /> : "Request Withdrawal" }
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            {/* Notification Section */}
            {currentNotification && (
                <div className="fixed bottom-4 right-4 z-50 transition-transform duration-500 animate-in fade-in slide-in-from-bottom-5">
                    <NotificationCard
                        imageUrl={currentNotification.imageUrl}
                        phone={currentNotification.phone}
                        amount={currentNotification.amount}
                        name={currentNotification.name}
                        data-ai-hint={currentNotification.aiHint}
                    />
                </div>
            )}


            {/* Stats Cards */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                        <DollarSign className="text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{format(balance || 0, 'KES')}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Today's Earnings</CardTitle>
                        <Calendar className="text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{format(todaysEarnings || 0, 'KES')}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Referral Earnings</CardTitle>
                        <Gift className="text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{format(referralEarnings || 0, 'KES')}</p>
                    </CardContent>
                </Card>
                 <Card className="flex flex-col">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Loyalty Points</CardTitle>
                        <Star className="text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{format(points || 0, 'KES')}</p>
                    </CardContent>
                    <CardFooter className="mt-auto">
                        <Button onClick={handleRedeemPoints} disabled={!points || points <= 0} className="w-full">
                            <Star className="mr-2" /> Redeem
                        </Button>
                    </CardFooter>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-primary">{plan}</p>
                    </CardContent>
                </Card>
            </div>
            
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Referral Earnings</CardTitle>
                    <CardDescription>Your referral earnings over the last 7 days.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={referralChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value) => `${currency} ${Number(value).toFixed(2)}`}
                                    contentStyle={{
                                        backgroundColor: 'hsl(var(--background))',
                                        borderColor: 'hsl(var(--border))'
                                    }}
                                />
                                <Legend />
                                <Bar dataKey="earnings" fill="hsl(var(--primary))" name={`Earnings (${currency})`} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>


            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-headline font-bold">Videos for You Today</h2>
            </div>

            {/* Surveys Section */}
            {isLoadingSurveys ? (
                <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {surveyAndAdCards}
                </div>
            )}
             {adsEnabled && bannerAd && (
                <AdBanner ad={bannerAd} />
            )}
        </div>
    );
}

