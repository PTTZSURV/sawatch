
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from '@/contexts/UserContext';
import { Loader2, Wallet } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function AuthPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { login, signup, isAuthenticated, isFirstLogin } = useUser();
    const { toast } = useToast();
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // States for login
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // States for signup
    const [signupName, setSignupName] = useState('');
    const [signupEmail, setSignupEmail] = useState('');
    const [signupPassword, setSignupPassword] = useState('');
    const [signupReferral, setSignupReferral] = useState('');


    useEffect(() => {
        const ref = searchParams.get('ref');
        if (ref) {
            setSignupReferral(ref);
        }
    }, [searchParams]);

    useEffect(() => {
        if(isAuthenticated) {
             if (isFirstLogin) {
                 // The referral code is now handled on the spin page after signup
                router.push('/spin');
            } else {
                router.push('/dashboard');
            }
        }
    }, [isAuthenticated, isFirstLogin, router]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        const success = await login(loginEmail);
        
        if (!success) {
            setError("Invalid email or password. Please try again.");
        }
        setIsLoading(false);
    };

     const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        const success = await signup(signupName, signupEmail);
        
        if (!success) {
            setError("Could not create an account. The email might already be in use.");
            setIsLoading(false);
        } else {
             // On successful signup, if there was a referral code, credit the referrer
            if (signupReferral) {
                // In a real app, you would have an API call to credit the referrer.
                // We'll simulate it with a toast message.
                toast({
                    title: "Referral Applied!",
                    description: "Your referrer has been awarded points. Thank you!"
                });
            }
        }
        // isLoading will be set to false implicitly by the redirect effect
    };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
        <div className="w-full max-w-md">
            <div className="text-center mb-6">
                <Link href="/home" className="inline-flex items-center gap-2">
                    <Wallet className="h-8 w-8 text-primary" />
                    <span className="text-2xl font-bold font-headline">PesaWatch</span>
                </Link>
            </div>
            <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Login</CardTitle>
                        <CardDescription>Welcome back! Please enter your details.</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleLogin}>
                        <CardContent className="space-y-4">
                             {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
                            <div className="space-y-2">
                                <Label htmlFor="email-login">Email</Label>
                                <Input id="email-login" type="email" placeholder="m@example.com" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-login">Password</Label>
                                <Input id="password-login" type="password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
                                {isLoading ? <Loader2 className="animate-spin" /> : "Login"}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </TabsContent>
            <TabsContent value="signup">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Sign Up</CardTitle>
                        <CardDescription>Create an account to start earning.</CardDescription>
                    </CardHeader>
                    <form onSubmit={handleSignup}>
                        <CardContent className="space-y-4">
                             {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
                             <div className="space-y-2">
                                <Label htmlFor="name-signup">Full Name</Label>
                                <Input id="name-signup" type="text" placeholder="John Doe" required value={signupName} onChange={e => setSignupName(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email-signup">Email</Label>
                                <Input id="email-signup" type="email" placeholder="m@example.com" required value={signupEmail} onChange={e => setSignupEmail(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-signup">Password</Label>
                                <Input id="password-signup" type="password" required value={signupPassword} onChange={e => setSignupPassword(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="referral-code">Referral Code (Optional)</Label>
                                <Input id="referral-code" placeholder="Enter code here" value={signupReferral} onChange={e => setSignupReferral(e.target.value)} />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90" disabled={isLoading}>
                                 {isLoading ? <Loader2 className="animate-spin" /> : "Sign Up"}
                            </Button>
                        </CardFooter>
                    </form>
                </Card>
            </TabsContent>
            </Tabs>
        </div>
    </div>
  );
}
