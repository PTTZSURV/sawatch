
'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plan, MpesaDetails } from '@/lib/types';
import { useUser } from '@/contexts/UserContext';
import { ArrowLeft, Loader2, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validatePayment } from '@/ai/flows/validate-payment-flow';
import Image from 'next/image';

const USED_TRANSACTIONS_STORAGE_KEY = 'usedMpesaTransactions';
const formatCurrency = (amount: number) => `Kshs ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function UpgradePlanDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { setPlan, addPoints } = useUser();
    const { toast } = useToast();
    
    const [planDetails, setPlanDetails] = useState<Plan | null>(null);
    const [mpesaDetails, setMpesaDetails] = useState<MpesaDetails>({ tillNumber: '8440394', tillName: 'SUBZERO TECHNOLOGIES' });
    const [paymentMessage, setPaymentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [step, setStep] = useState(1);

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

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handlePaymentValidation = async () => {
        if (!planDetails || !mpesaDetails) return;
        if (!paymentMessage) {
            setValidationError("Please paste your M-PESA confirmation message.");
            return;
        }

        setIsLoading(true);
        setValidationError(null);

        try {
            const validationResult = await validatePayment({
                message: paymentMessage,
                planName: planDetails.planName,
                planPrice: planDetails.price,
            });

            if (validationResult.isValid && validationResult.transactionCode) {
                const usedTransactions = JSON.parse(localStorage.getItem(USED_TRANSACTIONS_STORAGE_KEY) || '[]');
                if (usedTransactions.includes(validationResult.transactionCode)) {
                    setValidationError("This transaction code has already been used for an upgrade. Please make a new payment.");
                    setIsLoading(false);
                    return;
                }

                usedTransactions.push(validationResult.transactionCode);
                localStorage.setItem(USED_TRANSACTIONS_STORAGE_KEY, JSON.stringify(usedTransactions));

                const planPrice = parseInt(planDetails.price, 10);
                if (!isNaN(planPrice)) {
                    addPoints(planPrice);
                }
                setPlan(planDetails.planName);
                
                toast({
                    title: "Upgrade Successful!",
                    description: `You are now on the ${planDetails.planName} plan. ${formatCurrency(planPrice)} in points has been added to your loyalty balance.`,
                    variant: 'default',
                    duration: 5000,
                });
                router.push('/dashboard');

            } else {
                setValidationError(validationResult.reason || "Payment validation failed. Please check the message and try again.");
            }
        } catch (error) {
            console.error(error);
            setValidationError("An unexpected error occurred during validation. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }
    
    const displayPrice = useMemo(() => {
        if (!planDetails) return '0.00';
        return parseInt(planDetails.price, 10).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }, [planDetails]);

    if (!planDetails || !mpesaDetails) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /> Loading plan details...</div>;

    return (
        <div className="max-w-xl mx-auto p-4">
            <Button variant="ghost" onClick={() => step === 1 ? router.back() : setStep(1)} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                {step === 1 ? 'Back to Plans' : 'Back to Payment'}
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Upgrade to {planDetails.planName}</CardTitle>
                    <CardDescription>Follow the steps below to complete your upgrade. The fee will be added to your loyalty points.</CardDescription>
                </CardHeader>
                {step === 1 ? (
                    <>
                        <CardContent className="space-y-6">
                            <div className="space-y-4 p-4 border rounded-lg">
                                <div className="flex justify-center">
                                    <Image src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/M-PESA_LOGO-01.svg/1280px-M-PESA_LOGO-01.svg.png" alt="M-PESA Logo" width={120} height={40} />
                                </div>
                                <h3 className="font-semibold text-lg text-center">Step 1: Make Payment</h3>
                                <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                                    <li>Go to your M-PESA menu.</li>
                                    <li>Select **Lipa na M-PESA**, then **Buy Goods and Services**.</li>
                                    <li>Enter the Till Number: <strong className="text-primary font-mono">{mpesaDetails.tillNumber}</strong></li>
                                    <li>Confirm the Till Name is <strong className="text-primary">{mpesaDetails.tillName}</strong>.</li>
                                    <li>Enter the Amount: <strong className="text-primary font-mono">{formatCurrency(parseInt(planDetails.price, 10))}</strong></li>
                                    <li>Enter your M-PESA PIN and confirm.</li>
                                    <li>You will receive a confirmation SMS from M-PESA.</li>
                                    <li>Copy the entire confirmation message.</li>
                                    <li>Click the button below to proceed to verification.</li>
                                </ol>
                            </div>

                            <div className="bg-muted p-4 rounded-lg space-y-2">
                                <p className="text-sm text-muted-foreground">Send <span className="font-bold text-primary">{formatCurrency(parseInt(planDetails.price, 10))}</span> to:</p>
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-xs">Till Number</p>
                                        <p className="font-mono font-semibold">{mpesaDetails.tillNumber}</p>
                                    </div>
                                    <Button size="sm" variant="ghost" onClick={() => copyToClipboard(mpesaDetails.tillNumber.toString())}><Copy className="h-4 w-4"/></Button>
                                </div>
                                 <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-xs">Till Name</p>
                                        <p className="font-semibold">{mpesaDetails.tillName}</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full" onClick={() => setStep(2)}>
                                I Have Paid, Proceed to Verify
                            </Button>
                        </CardFooter>
                    </>
                ) : (
                    <>
                        <CardContent className="space-y-6">
                             <div className="space-y-4">
                                <h3 className="font-semibold">Step 2: Verify Payment</h3>
                                <div className="space-y-2">
                                    <Label htmlFor="payment-message">Paste M-PESA Confirmation Message</Label>
                                    <Textarea
                                        id="payment-message"
                                        placeholder="e.g. QF45... Confirmed. Ksh... sent to ... for account..."
                                        value={paymentMessage}
                                        onChange={(e) => setPaymentMessage(e.target.value)}
                                        rows={5}
                                    />
                                </div>
                            </div>

                            {validationError && (
                                <Alert variant="destructive">
                                    <AlertDescription>{validationError}</AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={handlePaymentValidation} disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" /> : "Verify & Complete Upgrade"}
                            </Button>
                        </CardFooter>
                    </>
                )}
            </Card>
        </div>
    );
}
