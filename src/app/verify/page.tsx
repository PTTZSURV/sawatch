

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import { Copy, Loader2, LogOut } from 'lucide-react';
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
import { Logo } from '@/components/Logo';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCurrency } from '@/contexts/CurrencyContext';


type PaymentDetails = {
    tillName: string;
    tillNumber: string;
}

const USED_CODES_STORAGE_KEY = 'usedMpesaCodes';
const VERIFICATION_FEE_KES = 100;

export default function VerifyPage() {
    const router = useRouter();
    const { user, logout, verifyPhone, isPhoneVerified, isLoaded } = useUser();
    const { toast } = useToast();
    const { country, setCountry, currency, rate, isCurrencyLoading } = useCurrency();
    const [paymentDetails, setPaymentDetails] = useState<PaymentDetails | null>(null);
    const [mpesaMessage, setMpesaMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);

    useEffect(() => {
        if (isLoaded) {
            if (!user) {
                router.replace('/login');
            } else if (isPhoneVerified) {
                router.replace('/dashboard');
            }
        }
    }, [user, isPhoneVerified, isLoaded, router]);

    useEffect(() => {
        fetch('/data/plans.json')
            .then(res => res.json())
            .then(data => {
                setPaymentDetails(data.mpesaPaymentDetails);
            });
    }, []);
    
     const handleLogout = () => {
        logout();
        router.push('/home');
    }

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: "Copied!", description: `${text} copied to clipboard.` });
    };

    const handleConfirmPayment = async () => {
        if(!paymentDetails) return;

        setIsLoading(true);
        setValidationError(null);
        
        const tillName = "Spesa Bulks";

        try {
            const validationResult = await validatePayment({
                message: mpesaMessage,
                planName: "Phone Verification",
                planPrice: String(VERIFICATION_FEE_KES),
                tillName: tillName,
            });

            if (validationResult.isValid && validationResult.transactionCode) {
                 const usedCodes: string[] = JSON.parse(localStorage.getItem(USED_CODES_STORAGE_KEY) || '[]');

                if (usedCodes.includes(validationResult.transactionCode)) {
                    setValidationError("This M-PESA message has already been used.");
                    setIsLoading(false);
                    return;
                }

                usedCodes.push(validationResult.transactionCode);
                localStorage.setItem(USED_CODES_STORAGE_KEY, JSON.stringify(usedCodes));
                
                verifyPhone();
                toast({
                    title: "Verification Successful!",
                    description: `Your account has been verified. Welcome to PesaWatch!`,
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
    
    const verificationFee = VERIFICATION_FEE_KES * rate;

    if (!isLoaded || !user || isPhoneVerified || isCurrencyLoading) {
         return (
             <div className="flex h-screen items-center justify-center">
                <Loader2 className="animate-spin mr-2"/>
                <p>Loading...</p>
            </div>
         );
    }
    
    if (!paymentDetails) return <div className="flex h-screen items-center justify-center">Loading payment details...</div>;

    const ugandaPhoneNumber = "254705345975";
    const ugandaRecipientName = "Victor Kipngetich Langat";

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
            <div className="text-center mb-6">
                 <Logo className="h-10 w-10 text-primary mx-auto" />
                 <h1 className="text-2xl font-bold font-headline mt-2">PesaWatch</h1>
            </div>
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="font-headline text-center">Account Verification</CardTitle>
                    <CardDescription className="text-center">A one-time fee is required to verify your account and prevent spam.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                    <div className="space-y-2 pt-4">
                        <h3 className="font-bold">How to Pay with Payhero</h3>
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
                        <p>6. Enter Amount: <span className="font-bold">{currency} {verificationFee}</span></p>
                        <p>7. Enter your M-PESA PIN and confirm.</p>
                        <p>8. Once you receive the confirmation SMS, click the button below.</p>
                    </div>
                </CardContent>
                <CardFooter className="flex-col gap-4">
                     <Dialog onOpenChange={() => setValidationError(null)}>
                        <DialogTrigger asChild>
                            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">I have paid, Confirm Payment</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Confirm Your Payment</DialogTitle>
                                <DialogDescription>
                                    Paste the payment confirmation message you received below to finalize your verification.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                               <div className="flex justify-between text-lg"><span>Amount Due:</span> <span className="font-bold text-primary">{currency} {verificationFee}</span></div>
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
                    <Button variant="link" size="sm" className="text-muted-foreground" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" /> Not you? Logout
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}
