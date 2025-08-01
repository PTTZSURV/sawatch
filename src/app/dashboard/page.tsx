
'use client';
import { useUser } from '@/contexts/UserContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Crown, Video, Lock, Loader2, CheckCircle, Shield } from 'lucide-react';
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
import { useEffect, useState } from 'react';
import { Survey } from '@/lib/types';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { NotificationCard } from '@/components/NotificationCard';

interface Notification {
    name: string;
    phone: string;
    amount: number;
    imageUrl: string;
    aiHint?: string;
}

export default function DashboardPage() {
    const { user, balance, points, plan, withdraw, watchedSurveyIds } = useUser();
    const router = useRouter();
    const { toast } = useToast();
    const [surveys, setSurveys] = useState<Survey[]>([]);
    const [isLoadingSurveys, setIsLoadingSurveys] = useState(true);
    const [withdrawalAmount, setWithdrawalAmount] = useState('');
    const [withdrawalError, setWithdrawalError] = useState('');
    const [isWithdrawing, setIsWithdrawing] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [currentNotification, setCurrentNotification] = useState<Notification | null>(null);

    useEffect(() => {
        const fetchAndSetSurveys = async () => {
            setIsLoadingSurveys(true);
            try {
                const res = await fetch('/data/surveys.json'); // Corrected path
                if (!res.ok) {
                    throw new Error('Failed to fetch surveys');
                }
                const data = await res.json();
                const shuffled = data.surveys.sort(() => 0.5 - Math.random());
                setSurveys(shuffled);
            } catch (error) {
                console.error(error);
                setSurveys([]); // Set to empty array on error
            } finally {
                setIsLoadingSurveys(false);
            }
        };

        fetchAndSetSurveys();

        const fetchNotifications = async () => {
            const res = await fetch('/data/notifications.json');
            const data = await res.json();
            setNotifications(data.notifications);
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

    const getPlanLimits = (currentPlan: string | undefined) => {
        switch (currentPlan) {
            case 'Free Account':
                return { surveyLimit: 1, minWithdrawal: 4500 };
            case 'Business Basic':
                return { surveyLimit: 4, minWithdrawal: 3500 };
            case 'Business Premium':
                return { surveyLimit: 6, minWithdrawal: 2500 };
            case 'Business Expert':
                return { surveyLimit: Infinity, minWithdrawal: 1500 }; // All surveys are available
            default:
                return { surveyLimit: 1, minWithdrawal: 4500 };
        }
    };
    const { surveyLimit, minWithdrawal } = getPlanLimits(plan);

    const handleSurveyClick = (e: React.MouseEvent, isDisabled: boolean, isLocked: boolean, surveyId: string) => {
        if(isDisabled && !isLocked) return;

        if (isLocked) {
            e.preventDefault();
            router.push('/dashboard/upgrade');
        } else if (!isDisabled) {
            router.push(`/dashboard/survey/${surveyId}`);
        }
    };

    const handleWithdrawalRequest = () => {
        if (!balance) return;
        setIsWithdrawing(true);
        setWithdrawalError('');
        const amount = parseFloat(withdrawalAmount);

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
             setWithdrawalError(`The minimum withdrawal for the ${plan} plan is Ksh ${minWithdrawal}.`);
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

    return (
        <div className="space-y-8">
            <div className="flex flex-wrap gap-4 justify-between items-center">
                <h1 className="text-3xl font-headline font-bold">Dashboard</h1>
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">Withdraw Earnings</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Withdraw Earnings</DialogTitle>
                            <DialogDescription>
                                Enter the amount you wish to withdraw. Funds will be sent to your M-PESA.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="flex justify-between">
                                <span>Current Balance:</span><span className="font-bold">Kshs {balance?.toFixed(2)}</span>
                            </div>
                             <div className="flex justify-between">
                                <span>Minimum Withdrawal:</span><span className="font-bold">Kshs {minWithdrawal}</span>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Amount to withdraw</Label>
                                <Input id="amount" type="number" placeholder="e.g. 3000" value={withdrawalAmount} onChange={e => setWithdrawalAmount(e.target.value)} />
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
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                        <span className="text-muted-foreground">Kshs</span>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{balance?.toFixed(2)}</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Loyalty Points</CardTitle>
                        <span className="text-muted-foreground">Pts</span>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{points}</p>
                    </CardContent>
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
            
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-headline font-bold">Surveys For You Today</h2>
            </div>

            {/* Surveys Section */}
            {isLoadingSurveys ? (
                <div className="flex items-center justify-center p-8">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                    {surveys.map((survey, index) => {
                        const isWatched = watchedSurveyIds?.includes(survey.surveyId);
                        const isLocked = index >= surveyLimit && !isWatched;
                        const isDisabled = isWatched || isLocked;

                        return (
                            <div key={survey.surveyId} onClick={(e) => handleSurveyClick(e, isDisabled, isLocked, survey.surveyId)} className={cn("cursor-pointer", { 'pointer-events-none': isDisabled && !isLocked, 'opacity-60': isWatched })}>
                                <Card className={cn('transition-colors flex flex-col h-full', isLocked ? 'bg-muted/50 border-dashed' : 'hover:border-primary', { 'border-green-500': isWatched })}>
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <CardDescription>{survey.surveyCategory}</CardDescription>
                                                <CardTitle className="text-lg">Earn Kshs {survey.surveyAmount}</CardTitle>
                                            </div>
                                            {isLocked ? (
                                                <Lock className="h-6 w-6 text-muted-foreground" />
                                            ) : isWatched ? (
                                                <CheckCircle className="h-6 w-6 text-green-500" />
                                            ) : (
                                                <>
                                                    {index === 0 && !survey.surveyPaid ? (
                                                        <div className="text-xs font-bold bg-primary text-primary-foreground px-2 py-1 rounded-full">FREE</div>
                                                    ) : (
                                                        <Crown className="h-6 w-6 text-yellow-500" />
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="mt-auto">
                                        <Button className={cn("w-full", isWatched && 'bg-gray-400')} disabled={isWatched}>
                                            {isLocked ? <><Shield className="mr-2 h-4 w-4" /> Upgrade</> : isWatched ? <><CheckCircle className="mr-2 h-4 w-4" /> Watched</> : <><Video className="mr-2 h-4 w-4" /> Watch Video</>}
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    );
}
