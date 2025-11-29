
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from '@/contexts/UserContext';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

export default function AuthPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { signup, isUserLoading, isAuthenticated } = useUser();
    const auth = useAuth();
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

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        if (!auth) {
            setError("Authentication service is not available. Please try again later.");
            setIsLoading(false);
            return;
        }
        
        try {
            await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
            router.replace('/dashboard');
        } catch (error: any) {
             if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
                setError("Invalid email or password. Please try again.");
            } else {
                setError("An unexpected error occurred during login.");
            }
            setIsLoading(false);
        }
    };

     const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        
        const success = await signup(signupName, signupEmail, signupPassword, signupReferral);
        
        if (success) {
            if (signupReferral) {
                toast({
                    title: "Referral Applied!",
                    description: "Your referrer has been awarded Ksh 30. Thank you!"
                });
            }
             router.replace('/spin');
        } else {
            // Error toast is handled within the signup function in UserContext
            setIsLoading(false);
        }
    };

    if (isUserLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (isAuthenticated) {
        router.replace('/dashboard');
        return (
             <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p className="ml-2">Redirecting...</p>
            </div>
        );
    }


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900 p-4">
        <div className="w-full max-w-md">
            <div className="text-center mb-6">
                <Link href="/home" className="inline-flex items-center gap-2">
                    <Logo className="h-8 w-8 text-primary" />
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
                            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isLoading}>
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
                            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90" disabled={isLoading}>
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
