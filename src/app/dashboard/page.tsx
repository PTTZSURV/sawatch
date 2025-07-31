
'use client';
import { useUser } from '@/contexts/UserContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Crown, Video } from 'lucide-react';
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

export default function DashboardPage() {
    const { balance, points, plan } = useUser();
    const [surveys, setSurveys] = useState<Survey[]>([]);
    const [visibleSurveys, setVisibleSurveys] = useState<Survey[]>([]);

    useEffect(() => {
        fetch('/data/surveys.json')
            .then(res => res.json())
            .then(data => setSurveys(data.surveys));
    }, []);

    useEffect(() => {
        const getSurveyLimit = (currentPlan: string) => {
            switch (currentPlan) {
                case 'Free Account':
                    return 1;
                case 'Business Basic':
                    return 4;
                case 'Business Premium':
                    return 6;
                case 'Business Expert':
                    return 10;
                default:
                    return 1;
            }
        };

        const limit = getSurveyLimit(plan);
        setVisibleSurveys(surveys.slice(0, limit));
    }, [plan, surveys]);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-headline font-bold">Dashboard</h1>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
                        <span className="text-muted-foreground">Kshs</span>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold">{balance.toFixed(2)}</p>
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
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="bg-accent text-accent-foreground hover:bg-accent/90">Withdraw</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Withdraw Earnings</DialogTitle>
                            <DialogDescription>
                                Enter the amount you wish to withdraw. Funds will be sent to your M-PESA.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <p>Current Balance: <span className="font-bold">Kshs {balance.toFixed(2)}</span></p>
                            <div className="space-y-2">
                                <Label htmlFor="amount">Amount to withdraw</Label>
                                <Input id="amount" type="number" placeholder="e.g. 3000" />
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">
                                Cancel
                                </Button>
                            </DialogClose>
                            <Button type="submit">Request Withdrawal</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Surveys Section */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {visibleSurveys.map((survey, index) => (
                    <Link href={`/dashboard/survey/${survey.surveyId}`} key={survey.surveyId}>
                        <Card className="hover:border-primary transition-colors flex flex-col h-full">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardDescription>{survey.surveyCategory}</CardDescription>
                                        <CardTitle className="text-lg">Earn Kshs {survey.surveyAmount}</CardTitle>
                                    </div>
                                    {index === 0 && !survey.surveyPaid ? (
                                        <div className="text-xs font-bold bg-primary text-primary-foreground px-2 py-1 rounded-full">FREE</div>
                                    ) : (
                                        <Crown className="h-6 w-6 text-yellow-500" />
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="mt-auto">
                                <Button className="w-full">
                                    <Video className="mr-2 h-4 w-4" />
                                    Watch Video
                                </Button>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
