

'use client';

import { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plan } from '@/lib/types';
import { useUser } from '@/contexts/UserContext';
import { ArrowLeft, Copy, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { validatePayment } from '@/ai/flows/validate-payment-flow';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCurrency } from '@/contexts/CurrencyContext';


type PaymentDetails = {
    tillName: string;
    tillNumber: string;
}

const USED_CODES_STORAGE_KEY = 'usedMpesaCodes';

export default function UpgradePlanDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { setPlan, addPoints } = useUser();
    const { toast } = useToast();
    const { country, setCountry, currency, rate, format, isCurrencyLoading } = useCurrency();
    const [planDetails, setPlanDetails] = useState<Plan | null>(null);
    const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
    const [mpesaMessage, setMpesaMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    const planName = decodeURIComponent(params.plan as string);

    useEffect(() => {
        if (planName) {
            fetch('/data/plans.json')
                .then(res => res.json())
                .then(data => {
                    const foundPlan = data.surveyPlans.find((p: Plan) => p.planName === planName);
                    setPlanDetails(foundPlan);
                    setPaymentDetails(data.mpesaPaymentDetails);
                });
        }
    }, [planName]);

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handleConfirmPayment = async () => {
        if(!planDetails || !paymentDetails) return;

        setIsLoading(true);
        setValidationError(null);

        const tillName = "Spesa Bulks";

        try {
            const validationResult = await validatePayment({
                message: mpesaMessage,
                planName: planDetails.planName,
                planPrice: planDetails.price,
                tillName: tillName,
            });

            if (validationResult.isValid && validationResult.transactionCode) {
                 const usedCodes: string[] = JSON.parse(localStorage.getItem(USED_CODES_STORAGE_KEY) || '[]');

                if (usedCodes.includes(validationResult.transactionCode)) {
                    setValidationError("This M-PESA message has already been used for an upgrade.");
                    setIsLoading(false);
                    return;
                }

                // Add code to used list and save
                usedCodes.push(validationResult.transactionCode);
                localStorage.setItem(USED_CODES_STORAGE_KEY, JSON.stringify(usedCodes));
                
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
        if (!planDetails) return { amount: '0', currency: 'Ksh' };
        const convertedAmount = parseInt(planDetails.price, 10) * rate;
        return { amount: convertedAmount.toLocaleString(), currency: currency };
    }, [planDetails, currency, rate]);

    if (!planDetails || !paymentDetails || isCurrencyLoading) return <div className="flex h-full items-center justify-center">Loading plan details...</div>;

    const ugandaPhoneNumber = "254705345975";

    return (
        <div className="max-w-xl mx-auto">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Plans
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">How To Pay</CardTitle>
                    <CardDescription>Follow these steps to complete your upgrade to the <span className="font-bold text-primary">{planDetails.planName}</span> plan.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="space-y-2">
                        <Label htmlFor="country">Select Your Country</Label>
                         <Select onValueChange={(value) => setCountry(value as 'KE' | 'UG')} defaultValue={country}>
                            <SelectTrigger id="country" className="w-full">
                                <SelectValue placeholder="Select a country" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="KE">Kenya</SelectItem>
                                <SelectItem value="UG">Uganda</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    
                    <div className="space-y-2 pt-4 border-t">
                        <h3 className="font-bold text-base">Pay with Payhero</h3>
                        <p>1. Go to your M-PESA menu.</p>
                        <p>2. Select: <span className="font-semibold">Lipa na M-PESA</span></p>
                        <p>3. Select: <span className="font-semibold">Paybill</span></p>
                        <div>
                            <p>4. Enter business no:</p>
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                                <span className="font-mono font-bold text-lg">400200</span>
                                <Button size="icon" variant="ghost" onClick={() => copyToClipboard('400200')}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <div>
                            <p>5. Enter Account no:</p>
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                                <span className="font-mono font-bold text-lg">3115</span>
                                <Button size="icon" variant="ghost" onClick={() => copyToClipboard('3115')}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                        <p>6. Enter Amount: <span className="font-bold">{displayPrice.currency} {displayPrice.amount}</span></p>
                        <p>7. Enter your M-PESA PIN and confirm.</p>
                        <p>8. Once you receive the confirmation SMS, click the button below.</p>
                    </div>
                    
                </CardContent>
                <CardFooter>
                     <Dialog onOpenChange={() => setValidationError(null)}>
                        <DialogTrigger asChild>
                            <Button className="w-full bg-accent text-accent-foreground hover:bg-accent/90">I have paid, Confirm Payment</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Confirm Your Payment</DialogTitle>
                                <DialogDescription>
                                    Paste the payment confirmation message you received below to finalize your upgrade.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                               <div className="flex justify-between text-lg"><span>Amount Due:</span> <span className="font-bold text-primary">{displayPrice.currency} {displayPrice.amount}</span></div>
                                <div className="space-y-2">
                                    <Label htmlFor="mpesa-message">Payment Confirmation Message</Label>
                                    <Textarea 
                                        id="mpesa-message"
                                        placeholder="Paste the confirmation SMS here..."
                                        value={mpesaMessage}
                                        onChange={(e) => setMpesaMessage(e.target.value)}
                                        rows={6}
                                    />
                                </div>
                                {validationError && (
                                    <Alert variant="destructive">
                                        <AlertDescription>{validationError}</AlertDescription>
                                    </Alert>
                                )}
                            </div>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button type="button" variant="secondary">
                                    Cancel
                                    </Button>
                                </DialogClose>
                                <Button onClick={handleConfirmPayment} disabled={isLoading || !mpesaMessage}>
                                    {isLoading ? <Loader2 className="animate-spin" /> : "Confirm Payment"}
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </CardFooter>
            </Card>
        </div>
    );
}
