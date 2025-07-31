
'use client';

import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useUser } from '@/contexts/UserContext';
import { Wallet } from 'lucide-react';
import Link from 'next/link';
import { useEffect } from 'react';

export default function AuthPage() {
  const router = useRouter();
  const { login, isAuthenticated, isFirstLogin } = useUser();

  useEffect(() => {
    if (isAuthenticated) {
        router.push('/dashboard');
    }
  }, [isAuthenticated, router])

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    login();
    // The redirection logic will now be handled by the useEffect
    // to ensure it happens after the state is correctly updated.
  };
  
    useEffect(() => {
        if(isAuthenticated) {
             if (isFirstLogin) {
                router.push('/referral');
            } else {
                router.push('/dashboard');
            }
        }
    }, [isAuthenticated, isFirstLogin, router])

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
                    <form onSubmit={handleAuth}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email-login">Email</Label>
                                <Input id="email-login" type="email" placeholder="m@example.com" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-login">Password</Label>
                                <Input id="password-login" type="password" required />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Login</Button>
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
                    <form onSubmit={handleAuth}>
                        <CardContent className="space-y-4">
                             <div className="space-y-2">
                                <Label htmlFor="name-signup">Full Name</Label>
                                <Input id="name-signup" type="text" placeholder="John Doe" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email-signup">Email</Label>
                                <Input id="email-signup" type="email" placeholder="m@example.com" required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password-signup">Password</Label>
                                <Input id="password-signup" type="password" required />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full bg-accent text-accent-foreground hover:bg-accent/90">Sign Up</Button>
                        </CardFooter>
                    </form>
                </Card>
            </TabsContent>
            </Tabs>
        </div>
    </div>
  );
}
