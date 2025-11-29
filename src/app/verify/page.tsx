
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import { Loader2, LogOut, Copy, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Logo } from '@/components/Logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { validatePayment } from '@/ai/flows/validate-payment-flow';
import { MpesaDetails } from '@/lib/types';
import Image from 'next/image';

const USED_TRANSACTIONS_STORAGE_KEY = 'usedMpesaTransactions';
const VERIFICATION_FEE_KES = 100;

export default function VerifyPage() {
    const router = useRouter();
    const { user, logout, verifyPhone, isPhoneVerified, isLoaded, addPoints, isAuthenticated, isFirstLogin } = useUser();
    const { toast } = useToast();
    const [mpesaDetails, setMpesaDetails] = useState<MpesaDetails>({ tillNumber: '8440394', tillName: 'SUBZERO TECHNOLOGIES' });
    const [paymentMessage, setPaymentMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [step, setStep] = useState(1);

    useEffect(() => {
        if (isLoaded) {
            if (!isAuthenticated) {
                router.replace('/login');
            } else if (isFirstLogin) {
                router.replace('/spin');
            } else if (isPhoneVerified) {
                router.replace('/dashboard');
            }
        }
    }, [user, isPhoneVerified, isLoaded, router, isAuthenticated, isFirstLogin]);

    const handleLogout = () => {
        logout();
    };
    
    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handlePaymentValidation = async () => {
        if (!mpesaDetails) return;
        if (!paymentMessage) {
            setValidationError("Please paste your M-PESA confirmation message.");
            return;
        }

        setIsLoading(true);
        setValidationError(null);

        try {
            const validationResult = await validatePayment({
                message: paymentMessage,
                planName: 'Phone Verification',
                planPrice: VERIFICATION_FEE_KES.toString(),
            });

            if (validationResult.isValid && validationResult.transactionCode) {
                const usedTransactions = JSON.parse(localStorage.getItem(USED_TRANSACTIONS_STORAGE_KEY) || '[]');
                if (usedTransactions.includes(validationResult.transactionCode)) {
                    setValidationError("This transaction code has already been used. Please make a new payment if needed.");
                    setIsLoading(false);
                    return;
                }
                
                usedTransactions.push(validationResult.transactionCode);
                localStorage.setItem(USED_TRANSACTIONS_STORAGE_KEY, JSON.stringify(usedTransactions));
                
                addPoints(VERIFICATION_FEE_KES);
                verifyPhone();
                toast({
                    title: "Verification Successful!",
                    description: `Your account has been verified. Kshs ${VERIFICATION_FEE_KES} has been added to your loyalty points.`,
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
    };


    if (!isLoaded || !user || isPhoneVerified) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin mr-2" />
                <p>Loading...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
            <div className="text-center mb-6">
                <Logo className="h-10 w-10 text-primary mx-auto" />
                <h1 className="text-2xl font-bold font-headline mt-2">PesaWatch</h1>
            </div>
            <Card className="w-full max-w-md">
                 {step === 1 ? (
                    <>
                        <CardHeader>
                            <CardTitle className="font-headline text-center">Account Verification</CardTitle>
                            <CardDescription className="text-center">A one-time fee of <span className="font-bold">Kshs {VERIFICATION_FEE_KES.toFixed(2)}</span> is required. This amount will be added to your loyalty points balance, which you can redeem for cash.</CardDescription>
                        </CardHeader>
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
                                    <li>Enter the Amount: <strong className="text-primary font-mono">Kshs {VERIFICATION_FEE_KES.toFixed(2)}</strong></li>
                                    <li>Enter your M-PESA PIN and confirm.</li>
                                    <li>You will receive a confirmation SMS from M-PESA.</li>
                                    <li>Copy the entire confirmation message.</li>
                                    <li>Click the button below to proceed to verification.</li>
                                </ol>
                            </div>
                            <div className="bg-muted p-4 rounded-lg space-y-2">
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
                        <CardFooter className="flex-col gap-2">
                            <Button className="w-full" onClick={() => setStep(2)}>
                                I Have Paid, Proceed to Verify
                            </Button>
                            <Button variant="link" size="sm" className="text-muted-foreground" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" /> Not you? Logout
                            </Button>
                        </CardFooter>
                    </>
                 ) : (
                    <>
                        <CardHeader>
                            <Button variant="ghost" onClick={() => setStep(1)} className="mb-2 justify-start px-0">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Back to Payment
                            </Button>
                            <CardTitle className="font-headline text-center">Step 2: Verify Payment</CardTitle>
                             <CardDescription className="text-center">Paste the entire M-PESA confirmation message you received below.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="payment-message">M-PESA Confirmation Message</Label>
                                <Textarea
                                    id="payment-message"
                                    placeholder="e.g. QF45... Confirmed. Ksh100.00 sent to ... for account..."
                                    value={paymentMessage}
                                    onChange={(e) => setPaymentMessage(e.target.value)}
                                    rows={5}
                                />
                            </div>

                             {validationError && (
                                <Alert variant="destructive">
                                    <AlertDescription>{validationError}</AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                        <CardFooter className="flex-col gap-4">
                            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={handlePaymentValidation} disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" /> : `Verify & Pay Kshs ${VERIFICATION_FEE_KES.toFixed(2)}`}
                            </Button>
                        </CardFooter>
                    </>
                 )}
            </Card>
        </div>
    );
}
