
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plan } from '@/lib/types';
import { useUser } from '@/contexts/UserContext';
import { ArrowLeft, Loader2, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCurrency } from '@/contexts/CurrencyContext';
import { requestStkPush } from '@/ai/flows/stk-push-flow';

const USED_TRANSACTIONS_STORAGE_KEY = 'usedMpesaTransactions';

export default function UpgradePlanDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { user, setPlan, addPoints } = useUser();
    const { toast } = useToast();
    const { currency, rate, isCurrencyLoading } = useCurrency();
    const [planDetails, setPlanDetails] = useState<Plan | null>(null);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [stkError, setStkError] = useState<string | null>(null);

    const planName = decodeURIComponent(params.plan as string);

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

    const handlePayment = async () => {
        if (!planDetails) return;
        if (!phoneNumber) {
            setStkError("Please enter your M-PESA phone number.");
            return;
        }

        setIsLoading(true);
        setStkError(null);

        try {
            const transactionKey = `${USED_TRANSACTIONS_STORAGE_KEY}_${planDetails.planName}`;
            if (localStorage.getItem(transactionKey)) {
                setStkError("A payment has already been initiated for this plan upgrade. Please check your phone or contact support.");
                setIsLoading(false);
                return;
            }

            const result = await requestStkPush({
                amount: parseInt(planDetails.price, 10), // Send base amount in KES
                phoneNumber: phoneNumber,
                transactionDesc: `Upgrade to ${planDetails.planName} for ${user?.email}`
            });

            if (result.success) {
                toast({
                    title: "STK Push Sent!",
                    description: result.message || `Check your phone to approve the payment of ${currency} ${displayPrice.amount} for the ${planDetails.planName} plan.`,
                });
                
                localStorage.setItem(transactionKey, 'true');

                // Simulate waiting for callback and verification
                toast({
                    title: "Processing Upgrade...",
                    description: "We are confirming your payment. This may take a moment.",
                });

                setTimeout(() => {
                    const planPrice = parseInt(planDetails.price, 10);
                    if (!isNaN(planPrice)) {
                        addPoints(planPrice);
                    }
                    setPlan(planDetails.planName);
                    toast({
                        title: "Upgrade Successful!",
                        description: `You are now on the ${planDetails.planName} plan. ${planPrice} points have been added to your loyalty balance.`,
                        variant: 'default',
                    });
                    router.push('/dashboard');
                }, 8000); // Simulate delay for payment processing

            } else {
                setStkError(result.error || "Failed to initiate payment. Please try again.");
            }
        } catch (error) {
            console.error(error);
            setStkError("An unexpected error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    const displayPrice = useMemo(() => {
        if (!planDetails) return { amount: '0', currency: 'Ksh' };
        const convertedAmount = parseInt(planDetails.price, 10) * rate;
        return { amount: convertedAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), currency: currency };
    }, [planDetails, currency, rate]);

    if (!planDetails || isCurrencyLoading) return <div className="flex h-full items-center justify-center">Loading plan details...</div>;

    return (
        <div className="max-w-xl mx-auto">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Plans
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Upgrade to {planDetails.planName}</CardTitle>
                    <CardDescription>To complete your upgrade, please pay the one-time fee.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center bg-muted p-4 rounded-lg">
                        <p className="text-muted-foreground">Amount Due</p>
                        <p className="text-4xl font-bold text-primary">{displayPrice.currency} {displayPrice.amount}</p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="phone-number">M-PESA Phone Number</Label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="phone-number"
                                type="tel"
                                placeholder="e.g. 254712345678"
                                value={phoneNumber}
                                onChange={e => setPhoneNumber(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>
                     {stkError && (
                        <Alert variant="destructive">
                            <AlertDescription>{stkError}</AlertDescription>
                        </Alert>
                    )}
                    <p className="text-xs text-muted-foreground text-center">
                        You will receive a prompt on your phone to enter your M-PESA PIN to complete the payment.
                    </p>
                </CardContent>
                <CardFooter>
                    <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={handlePayment} disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : "Initiate Payment"}
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
