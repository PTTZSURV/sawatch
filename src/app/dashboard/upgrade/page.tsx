

'use client';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plan } from '@/lib/types';
import Link from 'next/link';
import { CheckCircle, Shield } from 'lucide-react';
import { useUser } from '@/contexts/UserContext';

const formatCurrency = (amount: number) => `Kshs ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function UpgradePage() {
    const [plans, setPlans] = useState<Plan[]>([]);
    const { plan: currentPlan } = useUser();

    useEffect(() => {
        fetch('/data/plans.json')
            .then(res => res.json())
            .then(data => setPlans(data.surveyPlans));
    }, []);

    const planFeatures = (plan: Plan) => {
        const parts = plan.earningPerSurvey.split('-').map(s => parseInt(s.trim()));
        const minEarning = parts[0];
        const maxEarning = parts[1];
        
        const minDaily = minEarning * plan.dailySurvey;
        const maxDaily = maxEarning * plan.dailySurvey;
        const minMonthly = minDaily * 30;
        const maxMonthly = maxDaily * 30;

        return [
            `Videos per day: ${plan.dailySurvey}`,
            plan.planName !== 'Free Account' && `Potential daily income: ${formatCurrency(minDaily)} - ${formatCurrency(maxDaily)}`,
            plan.planName !== 'Free Account' && `Potential monthly income: ${formatCurrency(minMonthly)} - ${formatCurrency(maxMonthly)}`,
            `Minimum withdrawals: ${formatCurrency(plan.minimumWithdrawal)}`,
            `Earnings per video: ${formatCurrency(minEarning)} - ${formatCurrency(maxEarning)}`
        ].filter(Boolean) as string[];
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-headline font-bold">Upgrade Your Plan</h1>
            <p className="text-muted-foreground">Choose a plan to boost your earnings and unlock more features.</p>
            
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {plans.map(plan => (
                    <Card key={plan.planName} className={`flex flex-col ${currentPlan === plan.planName ? 'border-2 border-primary' : ''}`}>
                        <CardHeader>
                             <div className="flex justify-between items-center">
                                <CardTitle className="font-headline">{plan.planName}</CardTitle>
                                {currentPlan === plan.planName && <div className="text-xs font-bold bg-primary text-primary-foreground px-2 py-1 rounded-full">CURRENT</div>}
                            </div>
                            <div className="h-16">
                                <span className="text-3xl font-bold text-primary">{parseInt(plan.price, 10) === 0 ? 'Free' : formatCurrency(parseInt(plan.price, 10))}</span>
                                {plan.planName !== 'Free Account' && <span className="text-muted-foreground"> / one-time</span>}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <ul className="space-y-2">
                                {planFeatures(plan).map((feature, i) => (
                                    <li key={i} className="flex items-start gap-2 text-sm">
                                        <CheckCircle className="h-4 w-4 mt-1 shrink-0 text-primary" />
                                        <span>{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            {currentPlan === plan.planName ? (
                                <Button disabled className="w-full">Your Current Plan</Button>
                            ) : plan.planName === 'Free Account' ? (
                                <Button disabled variant="outline" className="w-full">
                                    Free Plan
                                </Button>
                            ) : (
                                <Link href={`/dashboard/upgrade/${encodeURIComponent(plan.planName)}`} className="w-full">
                                    <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                                        <Shield className="mr-2 h-4 w-4" />
                                        Upgrade Now
                                    </Button>
                                </Link>
                            )}
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
