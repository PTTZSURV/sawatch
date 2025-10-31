
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import { Loader2, LogOut, Phone } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Logo } from '@/components/Logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCurrency } from '@/contexts/CurrencyContext';
import { requestStkPush } from '@/ai/flows/stk-push-flow';

const USED_TRANSACTIONS_STORAGE_KEY = 'usedMpesaTransactions';
const VERIFICATION_FEE_KES = 100;

export default function VerifyPage() {
    const router = useRouter();
    const { user, logout, verifyPhone, isPhoneVerified, isLoaded } = useUser();
    const { toast } = useToast();
    const { currency, rate, isCurrencyLoading } = useCurrency();
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [stkError, setStkError] = useState<string | null>(null);

    useEffect(() => {
        if (isLoaded) {
            if (!user) {
                router.replace('/login');
            } else if (isPhoneVerified) {
                router.replace('/dashboard');
            }
        }
    }, [user, isPhoneVerified, isLoaded, router]);

    const handleLogout = () => {
        logout();
        router.push('/home');
    }
    
    const verificationFee = VERIFICATION_FEE_KES * rate;

    const handlePayment = async () => {
        if (!phoneNumber) {
            setStkError("Please enter your M-PESA phone number.");
            return;
        }

        setIsLoading(true);
        setStkError(null);

        try {
            // Check for used transaction for this specific purpose
            const usedForVerification = localStorage.getItem(`${USED_TRANSACTIONS_STORAGE_KEY}_verification`);
            if (usedForVerification) {
                setStkError("A payment has already been initiated for this verification. Please check your phone or contact support if you did not receive the prompt.");
                setIsLoading(false);
                return;
            }

            const result = await requestStkPush({
                amount: VERIFICATION_FEE_KES, // Send the base amount in KES
                phoneNumber: phoneNumber,
                transactionDesc: `PesaWatch Verification for ${user?.email}`
            });

            if (result.success) {
                toast({
                    title: "STK Push Sent!",
                    description: result.message || "Please check your phone and enter your M-PESA PIN to complete the payment.",
                });

                // Mark this transaction purpose as used
                localStorage.setItem(`${USED_TRANSACTIONS_STORAGE_KEY}_verification`, 'true');

                // Simulate waiting for callback and verification
                toast({
                    title: "Processing Payment...",
                    description: "We are confirming your payment. This may take a moment.",
                });

                setTimeout(() => {
                    verifyPhone();
                    toast({
                        title: "Verification Successful!",
                        description: "Your account has been verified. Welcome to PesaWatch!",
                        variant: 'default',
                    });
                    router.push('/dashboard');
                }, 8000); // Simulate delay for payment processing

            } else {
                setStkError(result.error || "Failed to initiate STK push. Please try again.");
            }
        } catch (error) {
            console.error(error);
            setStkError("An unexpected error occurred. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isLoaded || !user || isPhoneVerified || isCurrencyLoading) {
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
                <CardHeader>
                    <CardTitle className="font-headline text-center">Account Verification</CardTitle>
                    <CardDescription className="text-center">A one-time fee of <span className="font-bold">{currency} {verificationFee.toFixed(2)}</span> is required to verify your account and prevent spam.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                    <p className="text-xs text-muted-foreground text-center">You will receive a prompt on your phone to enter your M-PESA PIN.</p>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={handlePayment} disabled={isLoading}>
                        {isLoading ? <Loader2 className="animate-spin" /> : `Pay ${currency} ${verificationFee.toFixed(2)}`}
                    </Button>
                    <Button variant="link" size="sm" className="text-muted-foreground" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" /> Not you? Logout
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
