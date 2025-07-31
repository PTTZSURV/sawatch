
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plan } from '@/lib/types';
import { useUser } from '@/contexts/UserContext';
import { ArrowLeft, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function UpgradePlanDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { setPlan } = useUser();
    const { toast } = useToast();
    const [plan, setPlanDetails] = useState<Plan | null>(null);

    const planName = decodeURIComponent(params.plan as string);
    const tillNumber = "5372725"; // From prompt

    useEffect(() => {
        if (planName) {
            fetch('/data/plans.json')
                .then(res => res.json())
                .then(data => {
                    const foundPlan = data.surveyPlans.find((p: Plan) => p.planName === planName);
                    setPlanDetails(foundPlan);
                });
        }
    }, [planName]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handleConfirmPayment = () => {
        if(plan) {
            setPlan(plan.planName);
            toast({
                title: "Upgrade Successful!",
                description: `You are now on the ${plan.planName} plan.`,
                variant: 'default',
            });
            router.push('/dashboard');
        }
    }

    if (!plan) return <div className="flex h-full items-center justify-center">Loading plan details...</div>;

    return (
        <div>
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Plans
            </Button>
            <div className="grid md:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Selected Plan</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex justify-between"><span>Plan Name:</span> <span className="font-bold">{plan.planName}</span></div>
                        <div className="flex justify-between"><span>Surveys:</span> <span className="font-bold">{plan.dailySurvey} Surveys per day</span></div>
                        <div className="flex justify-between"><span>Withdraw Limit:</span> <span className="font-bold">Ksh {plan.minimumWithdrawal}</span></div>
                        <div className="flex justify-between"><span>Monthly Income:</span> <span className="font-bold">Ksh {plan.monthlyIncome}</span></div>
                        <hr />
                        <div className="flex justify-between text-lg"><span>Due Today:</span> <span className="font-bold text-primary">Ksh {plan.price}</span></div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">How To Pay</CardTitle>
                        <CardDescription>Follow these steps to complete your upgrade.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 text-sm">
                        <p>1. Go to your M-PESA menu.</p>
                        <p>2. Select: <span className="font-semibold">Lipa na M-PESA</span></p>
                        <p>3. Select: <span className="font-semibold">Buy Goods and Services</span></p>
                        <div>
                            <p>4. Enter Till No:</p>
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                                <span className="font-mono font-bold text-lg">{tillNumber}</span>
                                <Button size="icon" variant="ghost" onClick={() => copyToClipboard(tillNumber)}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <p>5. Enter Amount: <span className="font-bold">Ksh {plan.price}</span></p>
                        <p>6. Enter your M-PESA PIN and confirm.</p>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleConfirmPayment} className="w-full bg-accent text-accent-foreground hover:bg-accent/90">
                           I have paid, Confirm Payment
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
